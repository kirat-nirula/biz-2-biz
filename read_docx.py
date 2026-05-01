import zipfile
import xml.etree.ElementTree as ET
import sys

def read_docx(path):
    try:
        with zipfile.ZipFile(path) as docx:
            xml_content = docx.read('word/document.xml')
            tree = ET.fromstring(xml_content)
            text = []
            for elem in tree.iter('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}t'):
                if elem.text:
                    text.append(elem.text)
            return ''.join(text)
    except Exception as e:
        return str(e)

if __name__ == '__main__':
    print("--- PRD.docx ---")
    print(read_docx("PRD.docx"))
    print("\n--- BACKEND TO FORNTEND FLOW.docx ---")
    print(read_docx("BACKEND TO FORNTEND FLOW.docx"))
