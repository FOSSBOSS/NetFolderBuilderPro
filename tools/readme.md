# repo Maint tools etc.
```venv
cd ~/NetFolderBuilderPro

python3 -m venv ~/.venvs/polyexport
source ~/.venvs/polyexport/bin/activate

pip install playwright
playwright install chromium

python export_all_svg.py

python export_all_stl.py
```

These were used to get all the svg and stl files, 
and to populate the respective folders. 

Might populate this with some other repo / site 
Maintenance tools.

# Command output:

```Command_output
(polyexport) sn@ker:~/NetFolderBuilderPro$ python export_all_svg.py
127.0.0.1 - - [12/Dec/2026 19:40:43] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:40:43] "GET /index.css HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:40:43] "GET /js/GeometryEngine.js HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:40:43] "GET /js/PolyRegistry.js HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:40:43] "GET /js/PolyDatabase.js HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:40:43] "GET /js/Polygon.js HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:40:43] "GET /js/FoldingRenderer.js HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:40:43] "GET /js/LayoutManager.js HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:40:43] "GET /js/App.js HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:40:43] "GET /js/SolidExporters.js HTTP/1.1" 200 -
[1/120] SKIP: Tetrahedron
[2/120] SKIP: Cube
[3/120] SKIP: Octahedron
[4/120] SKIP: Dodecahedron
[5/120] SKIP: Icosahedron
[6/120] SKIP: Truncated Tetrahedron
[7/120] SKIP: Cuboctahedron
[8/120] SKIP: Truncated Cube
[9/120] SKIP: Truncated Octahedron
[10/120] SKIP: Rhombicuboctahedron
[11/120] OK: Truncated Cuboctahedron
[12/120] SKIP: Snub Cube
[13/120] SKIP: Icosidodecahedron
[14/120] SKIP: Truncated Dodecahedron
[15/120] SKIP: Truncated Icosahedron
[16/120] SKIP: Rhombicosidodecahedron
[17/120] SKIP: Truncated Icosidodecahedron
[18/120] SKIP: Snub Dodecahedron
[19/120] SKIP: Triangular Prism
[20/120] SKIP: Pentagonal Prism
[21/120] SKIP: Hexagonal Prism
[22/120] OK: Octagonal Prism
[23/120] SKIP: Decagonal Prism
[24/120] SKIP: Square Antiprism
[25/120] SKIP: Pentagonal Antiprism
[26/120] SKIP: Hexagonal Antiprism
[27/120] SKIP: Octagonal Antiprism
[28/120] SKIP: Decagonal Antiprism
[29/120] SKIP: Square Pyramid (J1)
[30/120] SKIP: Pentagonal Pyramid (J2)
[31/120] SKIP: Triangular Cupola (J3)
[32/120] SKIP: Square Cupola (J4)
[33/120] OK: Pentagonal Cupola (J5)
[34/120] SKIP: Pentagonal Rotunda (J6)
[35/120] SKIP: Elongated Triangular Pyramid (J7)
[36/120] SKIP: Elongated Square Pyramid (J8)
[37/120] SKIP: Elongated Pentagonal Pyramid (J9)
[38/120] SKIP: Gyroelongated Square Pyramid (J10)
[39/120] SKIP: Gyroelongated Pentagonal Pyramid (J11)
[40/120] SKIP: Triangular Bipyramid (J12)
[41/120] SKIP: Pentagonal Bipyramid (J13)
[42/120] SKIP: Elongated Triangular Bipyramid (J14)
[43/120] SKIP: Elongated Square Bipyramid (J15)
[44/120] SKIP: Elongated Pentagonal Bipyramid (J16)
[45/120] OK: Gyroelongated Square Bipyramid (J17)
[46/120] SKIP: Elongated Triangular Cupola (J18)
[47/120] SKIP: Elongated Square Cupola (J19)
[48/120] SKIP: Elongated Pentagonal Cupola (J20)
[49/120] SKIP: Elongated Pentagonal Rotunda (J21)
[50/120] SKIP: Gyroelongated Triangular Cupola (J22)
[51/120] SKIP: Gyroelongated Square Cupola (J23)
[52/120] SKIP: Gyroelongated Pentagonal Cupola (J24)
[53/120] SKIP: Gyroelongated Pentagonal Rotunda (J25)
[54/120] SKIP: Gyrobifastigium (J26)
[55/120] SKIP: Triangular Orthobicupola (J27)
[56/120] OK: Square Orthobicupola (J28)
[57/120] SKIP: Square Gyrobicupola (J29)
[58/120] SKIP: Pentagonal Orthobicupola (J30)
[59/120] SKIP: Pentagonal Gyrobicupola (J31)
[60/120] SKIP: Pentagonal Orthocupolarotunda (J32)
[61/120] SKIP: Pentagonal Gyrocupolarotunda (J33)
[62/120] SKIP: Pentagonal Orthobirotunda (J34)
[63/120] SKIP: Elongated Triangular Orthobicupola (J35)
[64/120] SKIP: Elongated Triangular Gyrobicupola (J36)
[65/120] SKIP: Elongated Square Gyrobicupola (J37)
[66/120] SKIP: Elongated Pentagonal Orthobicupola (J38)
[67/120] OK: Elongated Pentagonal Gyrobicupola (J39)
[68/120] SKIP: Elongated Pentagonal Orthocupolarotunda (J40)
[69/120] SKIP: Elongated Pentagonal Gyrocupolarotunda (J41)
[70/120] SKIP: Elongated Pentagonal Orthobirotunda (J42)
[71/120] SKIP: Elongated Pentagonal Gyrobirotunda (J43)
[72/120] SKIP: Gyroelongated Triangular Bicupola (J44)
[73/120] SKIP: Gyroelongated Square Bicupola (J45)
[74/120] SKIP: Gyroelongated Pentagonal Bicupola (J46)
[75/120] SKIP: Gyroelongated Pentagonal Cupolarotunda (J47)
[76/120] SKIP: Gyroelongated Pentagonal Birotunda (J48)
[77/120] SKIP: Augmented Triangular Prism (J49)
[78/120] OK: Biaugmented Triangular Prism (J50)
[79/120] SKIP: Triaugmented Triangular Prism (J51)
[80/120] SKIP: Augmented Pentagonal Prism (J52)
[81/120] SKIP: Biaugmented Pentagonal Prism (J53)
[82/120] SKIP: Augmented Hexagonal Prism (J54)
[83/120] SKIP: Parabiaugmented Hexagonal Prism (J55)
[84/120] SKIP: Metabiaugmented Hexagonal Prism (J56)
[85/120] SKIP: Triaugmented Hexagonal Prism (J57)
[86/120] SKIP: Augmented Dodecahedron (J58)
[87/120] SKIP: Parabiaugmented Dodecahedron (J59)
[88/120] SKIP: Metabiaugmented Dodecahedron (J60)
[89/120] OK: Triaugmented Dodecahedron (J61)
[90/120] SKIP: Metabidiminished Icosahedron (J62)
[91/120] SKIP: Tridiminished Icosahedron (J63)
[92/120] SKIP: Augmented Tridiminished Icosahedron (J64)
[93/120] SKIP: Augmented Truncated Tetrahedron (J65)
[94/120] SKIP: Augmented Truncated Cube (J66)
[95/120] SKIP: Biaugmented Truncated Cube (J67)
[96/120] SKIP: Augmented Truncated Dodecahedron (J68)
[97/120] SKIP: Parabiaugmented Truncated Dodecahedron (J69)
[98/120] SKIP: Metabiaugmented Truncated Dodecahedron (J70)
[99/120] SKIP: Triaugmented Truncated Dodecahedron (J71)
[100/120] OK: Gyrate Rhombicosidodecahedron (J72)
[101/120] SKIP: Parabigyrate Rhombicosidodecahedron (J73)
[102/120] SKIP: Metabigyrate Rhombicosidodecahedron (J74)
[103/120] SKIP: Trigyrate Rhombicosidodecahedron (J75)
[104/120] SKIP: Diminished Rhombicosidodecahedron (J76)
[105/120] SKIP: Paragyrate Diminished Rhombicosidodecahedron (J77)
[106/120] SKIP: Metagyrate Diminished Rhombicosidodecahedron (J78)
[107/120] SKIP: Bigyrate Diminished Rhombicosidodecahedron (J79)
[108/120] SKIP: Parabidiminished Rhombicosidodecahedron (J80)
[109/120] SKIP: Metabidiminished Rhombicosidodecahedron (J81)
[110/120] SKIP: Gyrate Bidiminished Rhombicosidodecahedron (J82)
[111/120] OK: Tridiminished Rhombicosidodecahedron (J83)
[112/120] SKIP: Snub Disphenoid (J84)
[113/120] SKIP: Snub Square Antiprism (J85)
[114/120] SKIP: Sphenocorona (J86)
[115/120] SKIP: Augmented Sphenocorona (J87)
[116/120] SKIP: Sphenomegacorona (J88)
[117/120] SKIP: Hebesphenomegacorona (J89)
[118/120] SKIP: Disphenocingulum (J90)
[119/120] SKIP: Bilunabirotunda (J91)
[120/120] SKIP: Triangular Hebesphenorotunda (J92)

Export complete
Exported: 10
Skipped:  110
Failed:   0
Location: /home/sn/NetFolderBuilderPro/SVGs

(polyexport) sn@ker:~/NetFolderBuilderPro$ python export_all_stl.py
127.0.0.1 - - [12/Dec/2026 19:47:24] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:47:24] "GET /index.css HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:47:24] "GET /js/GeometryEngine.js HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:47:24] "GET /js/PolyRegistry.js HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:47:24] "GET /js/PolyDatabase.js HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:47:24] "GET /js/Polygon.js HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:47:24] "GET /js/FoldingRenderer.js HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:47:24] "GET /js/LayoutManager.js HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:47:24] "GET /js/App.js HTTP/1.1" 200 -
127.0.0.1 - - [12/Dec/2026 19:47:24] "GET /js/SolidExporters.js HTTP/1.1" 200 -
[1/120] OK: Tetrahedron | 4 triangles | 14731.4 mm³
[2/120] OK: Cube | 12 triangles | 124999.8 mm³
[3/120] OK: Octahedron | 8 triangles | 38273.3 mm³
[4/120] OK: Dodecahedron | 36 triangles | 45920.7 mm³
[5/120] OK: Icosahedron | 20 triangles | 41815.1 mm³
[6/120] OK: Truncated Tetrahedron | 20 triangles | 41062.9 mm³
[7/120] OK: Cuboctahedron | 20 triangles | 36828.5 mm³
[8/120] OK: Truncated Cube | 44 triangles | 42713.6 mm³
[9/120] OK: Truncated Octahedron | 44 triangles | 52378.3 mm³
[10/120] OK: Rhombicuboctahedron | 44 triangles | 50279.9 mm³
[11/120] OK: Truncated Cuboctahedron | 92 triangles | 60745.7 mm³
[12/120] OK: Snub Cube | 44 triangles | 58411.1 mm³
[13/120] OK: Icosidodecahedron | 56 triangles | 51033.2 mm³
[14/120] OK: Truncated Dodecahedron | 116 triangles | 52984.7 mm³
[15/120] OK: Truncated Icosahedron | 116 triangles | 60424.4 mm³
[16/120] OK: Rhombicosidodecahedron | 116 triangles | 64790.4 mm³
[17/120] OK: Truncated Icosidodecahedron | 236 triangles | 61963.1 mm³
[18/120] OK: Snub Dodecahedron | 116 triangles | 60439.2 mm³
[19/120] OK: Triangular Prism | 8 triangles | 54126.5 mm³
[20/120] OK: Pentagonal Prism | 16 triangles | 50768.7 mm³
[21/120] OK: Hexagonal Prism | 20 triangles | 40594.9 mm³
[22/120] OK: Octagonal Prism | 28 triangles | 42893.2 mm³
[23/120] OK: Decagonal Prism | 36 triangles | 28380.6 mm³
[24/120] OK: Square Antiprism | 12 triangles | 42293.8 mm³
[25/120] OK: Pentagonal Antiprism | 16 triangles | 46584.7 mm³
[26/120] OK: Hexagonal Antiprism | 20 triangles | 36524.1 mm³
[27/120] OK: Octagonal Antiprism | 28 triangles | 29898.5 mm³
[28/120] OK: Decagonal Antiprism | 36 triangles | 24895.2 mm³
[29/120] OK: Square Pyramid (J1) | 6 triangles | 29462.8 mm³
[30/120] OK: Pentagonal Pyramid (J2) | 8 triangles | 8896.9 mm³
[31/120] OK: Triangular Cupola (J3) | 14 triangles | 18414.3 mm³
[32/120] OK: Square Cupola (J4) | 20 triangles | 18026.5 mm³
[33/120] OK: Pentagonal Cupola (J5) | 26 triangles | 10515.3 mm³
[34/120] OK: Pentagonal Rotunda (J6) | 36 triangles | 31299.8 mm³
[35/120] OK: Elongated Triangular Pyramid (J7) | 10 triangles | 11488.2 mm³
[36/120] OK: Elongated Square Pyramid (J8) | 14 triangles | 31048.6 mm³
[37/120] OK: Elongated Pentagonal Pyramid (J9) | 18 triangles | 40922.1 mm³
[38/120] OK: Gyroelongated Square Pyramid (J10) | 14 triangles | 32873.1 mm³
[39/120] OK: Gyroelongated Pentagonal Pyramid (J11) | 18 triangles | 36036.4 mm³
[40/120] OK: Triangular Bipyramid (J12) | 6 triangles | 12429.6 mm³
[41/120] OK: Pentagonal Bipyramid (J13) | 10 triangles | 21826.7 mm³
[42/120] OK: Elongated Triangular Bipyramid (J14) | 12 triangles | 5464.3 mm³
[43/120] OK: Elongated Square Bipyramid (J15) | 16 triangles | 24013.3 mm³
[44/120] OK: Elongated Pentagonal Bipyramid (J16) | 20 triangles | 47398.1 mm³
[45/120] OK: Gyroelongated Square Bipyramid (J17) | 16 triangles | 26183.6 mm³
[46/120] OK: Elongated Triangular Cupola (J18) | 26 triangles | 59009.2 mm³
[47/120] OK: Elongated Square Cupola (J19) | 36 triangles | 39069.9 mm³
[48/120] OK: Elongated Pentagonal Cupola (J20) | 46 triangles | 34018.0 mm³
[49/120] OK: Elongated Pentagonal Rotunda (J21) | 56 triangles | 44372.2 mm³
[50/120] OK: Gyroelongated Triangular Cupola (J22) | 26 triangles | 40207.4 mm³
[51/120] OK: Gyroelongated Square Cupola (J23) | 36 triangles | 42534.9 mm³
[52/120] OK: Gyroelongated Pentagonal Cupola (J24) | 46 triangles | 33891.8 mm³
[53/120] OK: Gyroelongated Pentagonal Rotunda (J25) | 56 triangles | 44974.0 mm³
[54/120] OK: Gyrobifastigium (J26) | 12 triangles | 20198.8 mm³
[55/120] OK: Triangular Orthobicupola (J27) | 20 triangles | 36828.4 mm³
[56/120] OK: Square Orthobicupola (J28) | 28 triangles | 36053.1 mm³
[57/120] OK: Square Gyrobicupola (J29) | 28 triangles | 36053.1 mm³
[58/120] OK: Pentagonal Orthobicupola (J30) | 36 triangles | 21030.6 mm³
[59/120] OK: Pentagonal Gyrobicupola (J31) | 36 triangles | 21030.5 mm³
[60/120] OK: Pentagonal Orthocupolarotunda (J32) | 46 triangles | 41815.1 mm³
[61/120] OK: Pentagonal Gyrocupolarotunda (J33) | 46 triangles | 39833.8 mm³
[62/120] OK: Pentagonal Orthobirotunda (J34) | 56 triangles | 56851.9 mm³
[63/120] OK: Elongated Triangular Orthobicupola (J35) | 32 triangles | 33932.3 mm³
[64/120] OK: Elongated Triangular Gyrobicupola (J36) | 32 triangles | 33932.2 mm³
[65/120] OK: Elongated Square Gyrobicupola (J37) | 44 triangles | 57347.4 mm³
[66/120] OK: Elongated Pentagonal Orthobicupola (J38) | 56 triangles | 41909.6 mm³
[67/120] OK: Elongated Pentagonal Gyrobicupola (J39) | 56 triangles | 41909.6 mm³
[68/120] OK: Elongated Pentagonal Orthocupolarotunda (J40) | 66 triangles | 51429.6 mm³
[69/120] OK: Elongated Pentagonal Gyrocupolarotunda (J41) | 66 triangles | 55024.6 mm³
[70/120] OK: Elongated Pentagonal Orthobirotunda (J42) | 76 triangles | 44803.7 mm³
[71/120] OK: Elongated Pentagonal Gyrobirotunda (J43) | 76 triangles | 48366.3 mm³
[72/120] OK: Gyroelongated Triangular Bicupola (J44) | 32 triangles | 38075.3 mm³
[73/120] OK: Gyroelongated Square Bicupola (J45) | 44 triangles | 53398.3 mm³
[74/120] OK: Gyroelongated Pentagonal Bicupola (J46) | 56 triangles | 39477.3 mm³
[75/120] OK: Gyroelongated Pentagonal Cupolarotunda (J47) | 66 triangles | 54468.2 mm³
[76/120] OK: Gyroelongated Pentagonal Birotunda (J48) | 76 triangles | 47576.8 mm³
[77/120] OK: Augmented Triangular Prism (J49) | 10 triangles | 33057.0 mm³
[78/120] OK: Biaugmented Triangular Prism (J50) | 12 triangles | 29039.1 mm³
[79/120] OK: Triaugmented Triangular Prism (J51) | 14 triangles | 37074.2 mm³
[80/120] OK: Augmented Pentagonal Prism (J52) | 18 triangles | 39372.5 mm³
[81/120] OK: Biaugmented Pentagonal Prism (J53) | 20 triangles | 32781.2 mm³
[82/120] OK: Augmented Hexagonal Prism (J54) | 22 triangles | 32168.8 mm³
[83/120] OK: Parabiaugmented Hexagonal Prism (J55) | 24 triangles | 34844.5 mm³
[84/120] OK: Metabiaugmented Hexagonal Prism (J56) | 24 triangles | 24225.1 mm³
[85/120] OK: Triaugmented Hexagonal Prism (J57) | 26 triangles | 26085.3 mm³
[86/120] OK: Augmented Dodecahedron (J58) | 38 triangles | 47104.5 mm³
[87/120] OK: Parabiaugmented Dodecahedron (J59) | 40 triangles | 48887.6 mm³
[88/120] OK: Metabiaugmented Dodecahedron (J60) | 40 triangles | 48887.6 mm³
[89/120] OK: Triaugmented Dodecahedron (J61) | 42 triangles | 47624.6 mm³
[90/120] OK: Metabidiminished Icosahedron (J62) | 16 triangles | 30257.7 mm³
[91/120] OK: Tridiminished Icosahedron (J63) | 14 triangles | 37687.9 mm³
[92/120] OK: Augmented Tridiminished Icosahedron (J64) | 16 triangles | 13820.9 mm³
[93/120] OK: Augmented Truncated Tetrahedron (J65) | 26 triangles | 25636.1 mm³
[94/120] OK: Augmented Truncated Cube (J66) | 52 triangles | 48815.4 mm³
[95/120] OK: Biaugmented Truncated Cube (J67) | 60 triangles | 54917.3 mm³
[96/120] OK: Augmented Truncated Dodecahedron (J68) | 126 triangles | 54378.7 mm³
[97/120] OK: Parabiaugmented Truncated Dodecahedron (J69) | 136 triangles | 46067.4 mm³
[98/120] OK: Metabiaugmented Truncated Dodecahedron (J70) | 136 triangles | 55825.3 mm³
[99/120] OK: Triaugmented Truncated Dodecahedron (J71) | 146 triangles | 52589.5 mm³
[100/120] OK: Gyrate Rhombicosidodecahedron (J72) | 116 triangles | 64456.3 mm³
[101/120] OK: Parabigyrate Rhombicosidodecahedron (J73) | 116 triangles | 60780.9 mm³
[102/120] OK: Metabigyrate Rhombicosidodecahedron (J74) | 116 triangles | 60780.9 mm³
[103/120] OK: Trigyrate Rhombicosidodecahedron (J75) | 116 triangles | 60780.8 mm³
[104/120] OK: Diminished Rhombicosidodecahedron (J76) | 106 triangles | 61172.1 mm³
[105/120] OK: Paragyrate Diminished Rhombicosidodecahedron (J77) | 106 triangles | 61172.1 mm³
[106/120] OK: Metagyrate Diminished Rhombicosidodecahedron (J78) | 106 triangles | 61172.2 mm³
[107/120] OK: Bigyrate Diminished Rhombicosidodecahedron (J79) | 106 triangles | 58234.1 mm³
[108/120] OK: Parabidiminished Rhombicosidodecahedron (J80) | 96 triangles | 57553.8 mm³
[109/120] OK: Metabidiminished Rhombicosidodecahedron (J81) | 96 triangles | 57553.8 mm³
[110/120] OK: Gyrate Bidiminished Rhombicosidodecahedron (J82) | 96 triangles | 57257.2 mm³
[111/120] OK: Tridiminished Rhombicosidodecahedron (J83) | 86 triangles | 53935.6 mm³
[112/120] OK: Snub Disphenoid (J84) | 12 triangles | 25080.0 mm³
[113/120] OK: Snub Square Antiprism (J85) | 28 triangles | 49422.1 mm³
[114/120] OK: Sphenocorona (J86) | 16 triangles | 26236.3 mm³
[115/120] OK: Augmented Sphenocorona (J87) | 18 triangles | 34176.1 mm³
[116/120] OK: Sphenomegacorona (J88) | 20 triangles | 20000.7 mm³
[117/120] OK: Hebesphenomegacorona (J89) | 24 triangles | 36938.6 mm³
[118/120] OK: Disphenocingulum (J90) | 28 triangles | 58268.0 mm³
[119/120] OK: Bilunabirotunda (J91) | 24 triangles | 17569.0 mm³
[120/120] OK: Triangular Hebesphenorotunda (J92) | 32 triangles | 43653.3 mm³

Export complete
Exported: 120
Skipped:  0
Failed:   0
Location: /home/sn/NetFolderBuilderPro/STLs

``` 
