import sys,glob,os
from PIL import Image
p=sys.argv[1]; d=max(glob.glob(f"{p}/.hyperframes/artifacts/snapshots/*/"),key=os.path.getmtime)
fs=sorted(glob.glob(d+"frame-*.png")); w=int(sys.argv[2]) if len(sys.argv)>2 else 480; h=w*16//9; n=min(len(fs),5)
c=Image.new("RGB",(n*(w+6),((len(fs)-1)//n+1)*(h+6)))
for i,f in enumerate(fs): c.paste(Image.open(f).convert("RGB").resize((w,h)),(i%n*(w+6),i//n*(h+6)))
c.save(f"{p}_sheet.jpg",quality=90)
