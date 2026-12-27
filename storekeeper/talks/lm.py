import cv2,numpy as np,mediapipe as mp,sys
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
def maker(video=False):
    return V.FaceLandmarker.create_from_options(V.FaceLandmarkerOptions(base_options=P.BaseOptions(model_asset_path='/home/user/five/mouth/face.task'),
        running_mode=V.RunningMode.IMAGE,num_faces=1,min_face_detection_confidence=.2,min_face_presence_confidence=.2,output_face_blendshapes=True,output_facial_transformation_matrixes=True))
def find(L,bgr,box=None,scale=3):
    H,W=bgr.shape[:2]
    x0,y0,x1,y1=box or (0,0,W,H)
    c=cv2.resize(bgr[y0:y1,x0:x1],None,fx=scale,fy=scale,interpolation=cv2.INTER_CUBIC)
    r=L.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(c,cv2.COLOR_BGR2RGB)))
    if not r.face_landmarks: return None
    p=np.array([[q.x*(x1-x0)+x0,q.y*(y1-y0)+y0] for q in r.face_landmarks[0]])
    return p,{b.category_name:b.score for b in r.face_blendshapes[0]},r.facial_transformation_matrixes[0]
