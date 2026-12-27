#!/bin/sh
# kernels.c into the three small wasm files, next to this file. Only needed when kernels.c changes; needs clang and wasm-ld.
set -e; cd "$(dirname "$0")"
for v in "plain " "simd -msimd128" "fast -msimd128 -mrelaxed-simd"; do n=${v%% *}
clang --target=wasm32 -nostdlib -O3 -ffast-math -fno-builtin ${v#* } -Wl,--no-entry -Wl,--import-memory -Wl,--strip-all -Wl,-z,stack-size=65536 -o $n.wasm kernels.c; done; ls -l *.wasm
