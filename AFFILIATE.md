# Satış ortaklığı (affiliate) rehberi

Hediye Bul sonuçlarındaki mağaza butonları `/go` sayfasından geçer:

1. Tıklama Supabase'deki `store_clicks` tablosuna kaydedilir (admin → Tıklamalar).
2. Mağaza için bir affiliate kuralı varsa ziyaretçi senin ortaklık linkinle mağazaya gider.
3. Kural yoksa link `utm_source=nealsam` ile gider (mağaza trafiği senden geldiğini görür).

Ortaklık kimlikleri **kodda değil**, Vercel'de `AFFILIATE_RULES` ortam değişkeninde durur.
Yeni bir program onaylandığında sadece bu değişkeni güncelleyip yeniden yayınlamak yeterli.

## 1. Başvurulacak yerler

| Mağazalar | Nereden | Kural türü |
|---|---|---|
| Amazon.com.tr | Amazon Ortaklık Programı (Associates) | `param:tag=...` |
| Hepsiburada | Hepsiburada'nın kendi satış ortaklığı programı | programın verdiği link şablonu |
| Trendyol, Sephora, Gratis, Watsons, Boyner, Teknosa, D&R… | Affiliate ağları: Admitad, ReklamAction, Gelirortakları | ağın verdiği "deeplink" şablonu |

Hangi mağazanın hangi ağda olduğu ve komisyon oranları zamanla değişir; başvururken kontrol et.
Başvuruda site adresi (nealsamhediye.com) ve Instagram hesabı istenir.

## 2. Vercel'e ekleme

Vercel → **nealsam-jfxz** → Settings → Environment Variables → **Add**

- Key: `AFFILIATE_RULES`
- Type: Config (değer gizli değil)
- Environments: Production (ve istersen Preview)
- Value: aşağıdaki gibi bir JSON

```json
{
  "amazon.com.tr": "param:tag=SENIN-AMAZON-TAGIN",
  "trendyol.com": "https://AGIN-DEEPLINK-ADRESI?ulp={url}",
  "sephora.com.tr": "https://AGIN-DEEPLINK-ADRESI?ulp={url}"
}
```

- Anahtar: mağazanın alan adı (`www.` olmadan).
- `param:` ile başlayan değer, linkin sonuna parametre ekler (Amazon).
- Diğer değerler ağın verdiği deeplink şablonudur; `{url}` yerine mağaza linki otomatik konur.
  Ağ panelinde parametrenin adı farklıysa (`ulp`, `url`, `murl` vb.) şablonu ağın verdiği gibi yaz,
  sadece mağaza linkinin geleceği yere `{url}` koy.

Kaydettikten sonra **Deployments → en son yayın → Redeploy**.

## 3. Kontrol

Sitede bir sonuç kartındaki mağaza butonuna tıkla. Açılan adresin içinde ortaklık kodun
(Amazon'da `tag=...`, ağlarda ağın alan adı) görünüyorsa çalışıyor.

## Supabase canlı tutma

`vercel.json` içindeki zamanlayıcı her gün `/api/keepalive` adresini çağırır; bu,
ücretsiz Supabase projesinin hareketsizlikten durdurulmasını önler.
İstersen Vercel'e `CRON_SECRET` adında rastgele bir değer ekle; o zaman bu adresi
sadece Vercel'in zamanlayıcısı çağırabilir.
