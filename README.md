# 韓國代購清單

手機用的代購清單網頁，買到商品時記錄韓幣金額。純靜態網頁，不需要建置。

- 改商品：編輯 `data.js`，圖片放在 `img/`，再執行 `python3 tools/make_font.py` 更新字型。
- 上傳前：改過任何檔案都要執行 `python3 tools/stamp.py` 更新版本號，手機才不會混用新舊檔案。
- 店家分類與預設匯率：`data.js` 開頭的 `SHOPS` 和 `RATE`。在網頁上改的匯率只存在自己的瀏覽器。
- 換 App 圖示：把新圖存成 `tools/icon-source.jpg`，執行 `python3 tools/make_icons.py`（需要 Pillow）。
- 購買記錄存在使用者自己的瀏覽器裡，不會上傳到這個 repo。

商品圖片版權屬各品牌所有，`deco/` 與 App 圖示的插圖版權屬 ©nagano，僅供個人使用，字型為 Chiron GoRound TC（SIL Open Font License）。
