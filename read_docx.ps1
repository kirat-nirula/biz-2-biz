Add-Type -AssemblyName System.IO.Compression.FileSystem
function Read-Docx($path) {
    $zip = [System.IO.Compression.ZipFile]::OpenRead($path)
    $entry = $zip.GetEntry('word/document.xml')
    $stream = $entry.Open()
    $reader = New-Object System.IO.StreamReader($stream)
    $xml = [xml]$reader.ReadToEnd()
    $reader.Close()
    $zip.Dispose()
    
    $ns = New-Object System.Xml.XmlNamespaceManager($xml.NameTable)
    $ns.AddNamespace("w", "http://schemas.openxmlformats.org/wordprocessingml/2006/main")
    
    $nodes = $xml.SelectNodes("//w:t", $ns)
    $text = ""
    foreach ($node in $nodes) {
        $text += $node.InnerText
    }
    return $text
}

Write-Host "--- PRD.docx ---"
Read-Docx "$PWD\PRD.docx"
Write-Host "`n--- BACKEND TO FORNTEND FLOW.docx ---"
Read-Docx "$PWD\BACKEND TO FORNTEND FLOW.docx"
