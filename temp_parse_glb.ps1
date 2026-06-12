$path = 'c:\Users\stani\OneDrive\Рабочий стол\project\multisite\models\model.glb'
$bytes = [System.IO.File]::ReadAllBytes($path)
$magic = [System.Text.Encoding]::ASCII.GetString($bytes,0,4)
$version = [BitConverter]::ToUInt32($bytes,4)
$length = [BitConverter]::ToUInt32($bytes,8)
Write-Host "magic=$magic version=$version length=$length"
$offset = 12
while ($offset -lt $bytes.Length) {
    $chunkLength = [BitConverter]::ToUInt32($bytes,$offset)
    $chunkType = [BitConverter]::ToUInt32($bytes,$offset+4)
    $offset += 8
    $chunkData = $bytes[$offset..($offset + $chunkLength - 1)]
    Write-Host "chunkType=$chunkType length=$chunkLength"
    if ($chunkType -eq 0x4E4F534A) {
        $json = [System.Text.Encoding]::UTF8.GetString($chunkData)
        $obj = ConvertFrom-Json $json
        Write-Host "nodes=$($obj.nodes.Count) meshes=$($obj.meshes.Count) scenes=$($obj.scenes.Count) materials=$($obj.materials.Count) bufferViews=$($obj.bufferViews.Count) accessors=$($obj.accessors.Count) scene=$($obj.scene)"
    }
    $offset += $chunkLength
}
