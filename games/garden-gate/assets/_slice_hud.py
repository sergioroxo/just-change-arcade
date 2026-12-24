#!/usr/bin/env python3
# Key the HUD-kit checkerboard, then auto-slice it into horizontal bands and save each crop.
from PIL import Image
from collections import deque

SRC="HUD kit.png"
im=Image.open(SRC).convert("RGBA")
W,H=im.size
data=list(im.getdata())
c0=data[0][:3]
c1=None
for x in range(W):
    p=data[x][:3]
    if abs(p[0]-c0[0])+abs(p[1]-c0[1])+abs(p[2]-c0[2])>36: c1=p;break
if c1 is None:c1=c0
tol=30
def isbg(p):
    return (abs(p[0]-c0[0])<=tol and abs(p[1]-c0[1])<=tol and abs(p[2]-c0[2])<=tol) or \
           (abs(p[0]-c1[0])<=tol and abs(p[1]-c1[1])<=tol and abs(p[2]-c1[2])<=tol)
visited=bytearray(W*H)
dq=deque()
def seed(i):
    if not visited[i] and isbg(data[i]): visited[i]=1;dq.append(i)
for x in range(W): seed(x);seed((H-1)*W+x)
for y in range(H): seed(y*W);seed(y*W+W-1)
while dq:
    i=dq.popleft();x=i%W;y=i//W
    for j in ((i-1) if x>0 else -1,(i+1) if x<W-1 else -1,(i-W) if y>0 else -1,(i+W) if y<H-1 else -1):
        if j>=0 and not visited[j] and isbg(data[j]): visited[j]=1;dq.append(j)
out=[(r,g,b,(0 if visited[y*W+x] else a)) for (x,y),(r,g,b,a) in
     (((idx%W,idx//W),data[idx]) for idx in range(W*H))]
im.putdata(out)

# row occupancy
def rowfull(y):
    base=y*W
    return sum(1 for x in range(W) if out[base+x][3]>40)
rows=[rowfull(y)>4 for y in range(H)]
bands=[];y=0
while y<H:
    if rows[y]:
        s=y
        while y<H and (rows[y] or (y+1<H and rows[y+1]) or (y+2<H and rows[y+2])): y+=1
        bands.append((s,y))
    else: y+=1
print("checker",c0,c1,"bands:")
for i,(a,b) in enumerate(bands):
    # x-extent
    xs=[x for yy in range(a,b) for x in range(W) if out[yy*W+x][3]>40]
    if not xs: continue
    x0,x1=min(xs),max(xs)
    crop=im.crop((max(0,x0-6),max(0,a-6),min(W,x1+6),min(H,b+6)))
    crop.save(f"hud_band_{i}.png")
    print(f"  band {i}: y[{a}-{b}] x[{x0}-{x1}] -> hud_band_{i}.png  size={crop.size}")
print("done")
