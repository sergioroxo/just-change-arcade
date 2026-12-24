#!/usr/bin/env python3
# Flood-key the baked transparency checkerboard from the borders inward,
# so a sprite's interior light areas (e.g. white top, teeth) are preserved.
from PIL import Image
from collections import deque
import sys

def keyout(path, out, tol=28):
    im = Image.open(path).convert("RGBA")
    W, H = im.size
    data = list(im.getdata())            # list of (r,g,b,a)
    # detect the two checker colours from the top-left corner row
    c0 = data[0][:3]
    c1 = None
    for x in range(W):
        p = data[x][:3]
        if abs(p[0]-c0[0])+abs(p[1]-c0[1])+abs(p[2]-c0[2]) > 36:
            c1 = p; break
    if c1 is None: c1 = c0
    def isbg(p):
        if abs(p[0]-c0[0])<=tol and abs(p[1]-c0[1])<=tol and abs(p[2]-c0[2])<=tol: return True
        if abs(p[0]-c1[0])<=tol and abs(p[1]-c1[1])<=tol and abs(p[2]-c1[2])<=tol: return True
        return False
    visited = bytearray(W*H)
    dq = deque()
    def seed(i):
        if not visited[i] and isbg(data[i]):
            visited[i] = 1; dq.append(i)
    for x in range(W):
        seed(x); seed((H-1)*W + x)
    for y in range(H):
        seed(y*W); seed(y*W + W-1)
    while dq:
        i = dq.popleft()
        x = i % W; y = i // W
        if x>0:   j=i-1;  (not visited[j]) and isbg(data[j]) and (visited.__setitem__(j,1), dq.append(j))
        if x<W-1: j=i+1;  (not visited[j]) and isbg(data[j]) and (visited.__setitem__(j,1), dq.append(j))
        if y>0:   j=i-W;  (not visited[j]) and isbg(data[j]) and (visited.__setitem__(j,1), dq.append(j))
        if y<H-1: j=i+W;  (not visited[j]) and isbg(data[j]) and (visited.__setitem__(j,1), dq.append(j))
    # apply transparency + 1px halo cleanup on light low-sat fringe
    out_data = data[:]
    for i in range(W*H):
        if visited[i]:
            r,g,b,a = data[i]; out_data[i] = (r,g,b,0)
    # halo: opaque pixel touching a transparent one, if light & low-saturation -> drop
    for i in range(W*H):
        if visited[i]: continue
        x = i % W; y = i // W
        touch = (x>0 and visited[i-1]) or (x<W-1 and visited[i+1]) or (y>0 and visited[i-W]) or (y<H-1 and visited[i+W])
        if touch:
            r,g,b,a = data[i]; mx=max(r,g,b); mn=min(r,g,b)
            if mx>178 and (mx-mn)<30:
                out_data[i] = (r,g,b,0)
    im.putdata(out_data)
    im.save(out)
    n = sum(visited)
    print(f"{path} -> {out}  ({n*100//(W*H)}% transparent, checker {c0}/{c1})")

for name in ["dancer_act1","dancer_act1_stiff","dancer_act2","arrows","helena","straightwell"]:
    keyout(f"{name}.png", f"{name}_k.png")
print("done")
