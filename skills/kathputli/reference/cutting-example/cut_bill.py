import cut_lib as C, os
C.save("bill", C.comps(C.magenta("bill.png"), 1, join=3)[0][2], 2600)
# the painted totals did not add up: swap those three rows for scribble rows
import cv2, numpy as np
i = cv2.imread("cut/bill.png", -1); c = i[..., :3].copy(); m = np.zeros(c.shape[:2], np.uint8)
for y in (2217, 2279, 2343): m[y:y + 46, 92:560] = (cv2.erode(c[y:y + 46, 92:560].min(-1), np.ones((9, 9))) < 175) * 255
m[:, 425:440] = 0; c = cv2.inpaint(c, m, 5, cv2.INPAINT_TELEA).astype(np.float32)
for y, s in ((2220, 1303), (2282, 1360), (2346, 1418)):
    for x0, x1 in ((92, 424), (442, 555)):
        r = i[s:s + 38, x0:x1, :3].astype(np.float32); c[y:y + 38, x0:x1] *= np.clip(r / np.percentile(r, 70, (0, 1)), 0, 1)
i[..., :3] = c.clip(0, 255); cv2.imwrite("cut/bill.png", i); cv2.imwrite("chk.png", i[2050:, :, :3])
