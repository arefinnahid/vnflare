import os

count = 0
for root, _, files in os.walk('.'):
    for f in files:
        if f.endswith('.html'):
            file_path = os.path.join(root, f)
            with open(file_path, 'r', encoding='utf-8') as fp:
                content = fp.read()
            if 'vixen_data.js' in content and 'vixen_pfps.js' not in content:
                content = content.replace(
                    '<script src="./src/vixen_plus/vixen_data.js?v=3.0.0"></script>',
                    '<script src="./src/vixen_plus/vixen_data.js?v=3.0.0"></script>\n  <script src="./src/vixen_plus/vixen_pfps.js"></script>'
                )
                with open(file_path, 'w', encoding='utf-8') as fp:
                    fp.write(content)
                count += 1
                print('Updated:', file_path)
print('Total updated HTML files:', count)
