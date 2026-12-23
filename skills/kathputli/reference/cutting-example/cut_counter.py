"""Splits the stall so the counter and everything standing on it is one front card; the back card has them painted out.
Before, a straight cut ran through the pots and the two halves drifted apart as the camera moved."""
import cv2, numpy as np
st = cv2.imread("cut/stall.png", -1); H, W = st.shape[:2]; cut = int(2150 * W / 3825)
P = lambda s: (np.array(s, np.float32).reshape(-1, 2) / 2 + [380, 1080]).round().astype(np.int32)   # traced on a 2x crop at (380, 1080)
outer = P([60,1040,62,890,180,830,195,800,250,793,215,720,210,500,222,455,290,420,250,380,260,350,285,350,215,240,215,190,245,140,300,120,310,90,450,66,560,66,680,90,690,110,750,150,772,210,765,260,720,340,735,370,730,420,762,460,775,545,800,550,840,470,870,410,930,375,945,405,978,420,935,455,905,510,900,570,870,660,820,695,775,700,775,740,810,740,828,770,910,770,917,845,950,850,945,720,895,690,897,655,935,650,930,620,1000,595,1110,588,1205,600,1260,500,1300,468,1335,480,1335,530,1310,530,1255,610,1285,625,1275,655,1270,750,1385,765,1440,720,1570,668,1600,690,1580,715,1440,790,1385,850,1410,920,1412,1040,1440,1040,1430,880,1520,870,1605,875,1605,760,1700,738,1800,745,1825,770,1822,1040])
hole = P([255,215,300,150,340,158,500,138,650,150,680,140,735,200,730,250,690,330,685,400,655,375,640,340,525,320,530,285,520,262,455,262,448,295,465,318,340,350,322,400,300,400,300,340,260,250])
m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [outer], 1); cv2.fillPoly(m, [hole], 0)
k = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
g = np.where(m > 0, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8)
g[cv2.erode(m, k(13)) > 0] = cv2.GC_FGD; g[cv2.dilate(m, k(15)) == 0] = cv2.GC_BGD; g[st[..., 3] < 60] = cv2.GC_BGD
y0, y1, x0, x1 = 1060, 1660, 360, 1340
sub = g[y0:y1, x0:x1].copy(); cv2.grabCut(st[y0:y1, x0:x1, :3].copy(), sub, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
f = np.zeros((H, W), np.uint8); f[y0:y1, x0:x1] = np.isin(sub, (1, 3))
f = cv2.morphologyEx(cv2.morphologyEx(f, cv2.MORPH_CLOSE, k(5)), cv2.MORPH_OPEN, k(3))
a = cv2.GaussianBlur(f * 255, (0, 0), 1.0); a[cut:] = 255
fr = st.copy(); fr[..., 3] = np.minimum(fr[..., 3], a); cv2.imwrite("cut/stallFront.png", fr)
d = cv2.dilate(f, k(9)); d[cut + 60:] = 0
bk = st.copy(); bk[y0-20:cut+80, x0-20:x1+20, :3] = cv2.inpaint(st[y0-20:cut+80, x0-20:x1+20, :3].copy(), d[y0-20:cut+80, x0-20:x1+20], 6, cv2.INPAINT_TELEA)
post = 652   # left edge of the back post: left of it there is only air
bk[y0:cut, 400:post, 3] = 0; bk[y0:cut, post:x1, 3] = np.maximum(bk[y0:cut, post:x1, 3], d[y0:cut, post:x1] * 255)
cv2.imwrite("cut/stallBack.png", bk)
v = []
for i in (fr, bk):
    al = i[..., 3:] / 255.; v.append((i[..., :3] * al + np.array([255, 0, 255]) * (1 - al))[1060:1720, 340:1360])
cv2.imwrite("chk.png", np.hstack(v))
