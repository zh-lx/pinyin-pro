# API Size

以下数据由 `pnpm size` 自动生成。ESM 各 API 为独立打包并开启 Tree Shaking 后的压缩体积；UMD 不支持按 API Tree Shaking，展示完整产物体积。括号内为对应产物 gzip 后的体积。

<table>
    <thead>
        <tr>
            <th>API</th>
            <th>ESM</th>
            <th>UMD</th>
        </tr>
    </thead>
    <tbody>
    <tr><td>pinyin</td><td>307.55 KB (gzip 135.00 KB)</td><td rowspan="7">318.35 KB (gzip 138.69 KB)</td></tr>
    <tr><td>segment</td><td>306.30 KB (gzip 134.21 KB)</td></tr>
    <tr><td>match</td><td>185.93 KB (gzip 80.99 KB)</td></tr>
    <tr><td>convert</td><td>1.78 KB (gzip 0.98 KB)</td></tr>
    <tr><td>html</td><td>308.39 KB (gzip 135.29 KB)</td></tr>
    <tr><td>polyphonic</td><td>180.75 KB (gzip 78.83 KB)</td></tr>
    <tr><td>总体积</td><td>563.95 KB (gzip 158.92 KB)</td></tr>
    </tbody>
</table>
