# reads the .tflite, folds DEQUANTIZE / RELU / PAD, writes graph.json and weights (float32 + int8)
import tflite,numpy as np,json,sys
f=sys.argv[1]; b=open(f,'rb').read(); m=tflite.Model.GetRootAs(b,0); g=m.Subgraphs(0)
names={v:k for k,v in vars(tflite.BuiltinOperator).items() if isinstance(v,int)}
def buf(t):
    T=g.Tensors(t); B=m.Buffers(T.Buffer()); n=B.DataLength()
    if not n: return None
    d=B.DataAsNumpy().tobytes(); ty={0:np.float32,1:np.float16,2:np.int32}[T.Type()]
    return np.frombuffer(d,ty).reshape(T.ShapeAsNumpy())
const={}; ops=[]
for i in range(g.OperatorsLength()):
    o=g.Operators(i); oc=m.OperatorCodes(o.OpcodeIndex()); k=names[max(oc.BuiltinCode(),oc.DeprecatedBuiltinCode())]
    ins=[int(x) for x in o.InputsAsNumpy()]; out=int(o.Outputs(0)); bo=o.BuiltinOptions()
    if k=='DEQUANTIZE': const[out]=buf(ins[0]).astype(np.float32); continue
    d=dict(k=k,i=ins,o=out)
    if k=='CONV_2D': p=tflite.Conv2DOptions(); p.Init(bo.Bytes,bo.Pos); d.update(s=p.StrideW()); assert p.FusedActivationFunction()==0
    if k=='DEPTHWISE_CONV_2D': p=tflite.DepthwiseConv2DOptions(); p.Init(bo.Bytes,bo.Pos); d.update(s=p.StrideW()); assert p.FusedActivationFunction()==0 and p.DepthMultiplier()==1 and p.Padding()==0
    if k=='PAD': pp=buf(ins[1]); assert pp[:3].sum()==0 and pp[3][0]==0; d['i']=ins[:1]; d['more']=int(pp[3][1])
    ops.append(d)
uses={}
for o in ops:
    for x in o['i']: uses[x]=uses.get(x,0)+1
def C(t): return const[t] if t in const else buf(t)
prod={o['o']:o for o in ops}; out=[]; W=[]; alias={}
def r(t):
    while t in alias: t=alias[t]
    return t
off=0; blobs=[]
def put(w,bi,kind):
    global off
    # int8 per output channel
    ax=(1,2,3) if kind=='c' else (0,1,2)
    s=np.abs(w).max(axis=ax,keepdims=True)/127; s[s==0]=1e-9
    q=np.clip(np.round(w/s),-127,127).astype(np.int8)
    a=dict(at=off,n=int(q.size)); off+=q.size; blobs.append((q,s.reshape(-1).astype(np.float32),bi.astype(np.float32))); return a
for o in ops:
    k=o['k']
    if k=='RELU':
        p=[x for x in out if x['o']==r(o['i'][0])][-1]
        if uses[o['i'][0]]==1: p['act']=1; alias[o['o']]=p['o']
        else: out.append(dict(k='relu',a=r(o['i'][0]),o=o['o']))
    elif k in('CONV_2D','DEPTHWISE_CONV_2D'):
        w=C(o['i'][1]); bi=C(o['i'][2]); dw=k[0]=='D'
        e=dict(k='dw' if dw else ('pw' if w.shape[1]==1 else 'c3'),a=r(o['i'][0]),o=o['o'],s=o['s'],act=0,ci=int(w.shape[3]),co=int(w.shape[3] if dw else w.shape[0]),w=len(blobs)); put(w,bi,'d' if dw else 'c'); out.append(e)
    elif k=='PAD': alias[o['o']]=o['i'][0]  # the smaller one is only added to the first channels
    elif k=='ADD': out.append(dict(k='add',a=r(o['i'][0]),b=r(o['i'][1]),o=o['o'],act=0))
    elif k=='MAX_POOL_2D': out.append(dict(k='pool',a=r(o['i'][0]),o=o['o']))
    elif k=='RESIZE_BILINEAR': out.append(dict(k='up',a=r(o['i'][0]),o=o['o']))
    elif k=='RESHAPE': out.append(dict(k='out',a=r(o['i'][0]),o=o['o'],n=int(g.Tensors(o['o']).ShapeAsNumpy()[-1])))
    else: raise Exception(k)
# number the tensors 0..n, 0 = the picture
ids={int(g.Inputs(0)):0}
for e in out:
    for x in('a','b'):
        if x in e: e[x]=ids[e[x]]
    if e['k']!='out': ids[e['o']]=len(ids); e['o']=ids[e['o']]
json.dump(out,open('graph.json','w'))
q=b''.join(x[0].tobytes() for x in blobs); sc=b''.join(x[1].tobytes()+x[2].tobytes() for x in blobs)
open('w8.bin','wb').write(q); open('wf.bin','wb').write(sc); print(len(out),'ops',len(q),len(sc)); print(out[:6]); print(out[-8:])
