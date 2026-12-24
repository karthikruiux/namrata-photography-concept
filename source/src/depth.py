# small depth map (near = white) for every sample photo, used by relief.js
import sys, json, numpy as np, cv2, onnxruntime as ort
k, n = int(sys.argv[1]), int(sys.argv[2])
o = ort.SessionOptions(); o.intra_op_num_threads = 2
s = ort.InferenceSession('/home/user/np/w3/dl/depth.onnx', o); i = s.get_inputs()[0].name
for p in json.load(open('photos.json'))[k::n]:
    im = cv2.cvtColor(cv2.imread(f"site/img/{p['id']}-s.webp"), cv2.COLOR_BGR2RGB); h, w = im.shape[:2]
    x = cv2.resize(im, (518, 518), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    x = ((x - [.485, .456, .406]) / [.229, .224, .225]).transpose(2, 0, 1)[None].astype(np.float32)
    d = s.run(None, {i: x})[0].squeeze(); a, b = np.percentile(d, (1, 99)); d = ((d - a) / (b - a)).clip(0, 1)
    f = 448 / max(w, h); d = cv2.resize(d, (round(w * f), round(h * f)), interpolation=cv2.INTER_AREA)
    d = cv2.GaussianBlur(cv2.dilate(d, np.ones((5, 5))), (0, 0), 1.6)
    cv2.imwrite(f"site/depth/{p['id']}.webp", (d * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 70])
