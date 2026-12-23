"""Resting hand from the green hand sheet (hands_a.png), mirrored to his right arm. Prints pin and palm points for paper.js."""
src = open("cut.py").read(); exec(src[:src.index("row = unpink")])
im = cv2.imread("hands_a.png").astype(np.float32); b, g, r = im[..., 0], im[..., 1], im[..., 2]
a = 1 - np.clip(((g - np.maximum(r, b)) / 255 - .06) / .3, 0, 1)
im[..., 1] = np.minimum(g, np.maximum(b, r * .74))
rgba = np.dstack([im, a * 255])
c = min(comps(rgba, 6), key=lambda c: abs(c[0] - 1620) + abs(c[1] - 2230))[2][:, ::-1].copy()
save("foreRest", c, 975)
