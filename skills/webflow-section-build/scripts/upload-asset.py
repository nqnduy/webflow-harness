#!/usr/bin/env python3
"""Upload file lên S3 theo kết quả create_asset của Webflow MCP.
Dùng: upload-asset.py <file> <create_asset.json>   (json = nguyên object `result` hoặc cả phản hồi của action)
In HTTP code (201 = xong) và hostedUrl."""
import json, subprocess, sys
path, js = sys.argv[1], sys.argv[2]
d = json.load(open(js))
d = d.get('result', d)
det, url = d['uploadDetails'], d['uploadUrl']
names = {'xAmzAlgorithm': 'X-Amz-Algorithm', 'xAmzCredential': 'X-Amz-Credential', 'xAmzDate': 'X-Amz-Date',
         'policy': 'Policy', 'xAmzSignature': 'X-Amz-Signature', 'successActionStatus': 'success_action_status',
         'contentType': 'Content-Type', 'cacheControl': 'Cache-Control'}
args = ['curl', '-s', '-o', '/dev/null', '-w', '%{http_code}', '-X', 'POST', url]
for k, v in det.items():
    args += ['-F', f'{names.get(k, k)}={v}']
args += ['-F', f"file=@{path};type={det.get('contentType', 'application/octet-stream')}"]
code = subprocess.run(args, capture_output=True, text=True).stdout
print(code, d.get('hostedUrl', ''))
sys.exit(0 if code == '201' else 1)
