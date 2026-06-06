import json
import sys
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

with open('rag_builder.ipynb', 'r', encoding='utf-8') as f:
    nb = json.load(f)

for i, cell in enumerate(nb['cells']):
    if cell['cell_type'] == 'code':
        source = ''.join(cell['source']) if isinstance(cell['source'], list) else cell['source']
        print(f"\n{'='*100}")
        print(f"CELL {i}:")
        print('='*100)
        print(source[:2500])
        if len(source) > 2500:
            print(f"...[TRUNCATED - {len(source) - 2500} chars remaining]...")
