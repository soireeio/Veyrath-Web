# KOKVARA OATH — Resmî Oyun Sitesi

Bu depo KOKVARA OATH'ın resmî tanıtım, indirme ve güncelleme merkezini içerir.

## Yayın

Cloudflare Pages, kökteki `wrangler.toml` dosyasını kullanır ve doğrudan `site/` klasörünü yayınlar. Eski tarayıcı oyunu denemesi ve `dist/` çıktısı resmî sitenin parçası değildir.

## Otomatik sürüm ve indirme merkezi

Site, herkese açık GitHub Releases API'sini bu depodan okur:

https://github.com/soireeio/Veyrath-Web/releases

Bu ayrı ve herkese açık yayın deposu, oyun kaynak kodunu yayımlamadan indirilebilir oyun paketlerini sunmak için kullanılır. Yeni bir kararlı (taslak olmayan, ön sürüm olmayan) GitHub Release yayımlandığında:
- En yeni sürüm indirme merkezinde güncel sürüm olarak görünür.
- Release açıklaması güncelleme notu ve duyuru olarak gösterilir.
- `.apk` dosyaları Android indirmesi olarak listelenir.
- `.exe`, `.msi` veya `.zip` dosyaları Windows indirmesi olarak listelenir.
- Önceki sürümler arşivde kalır; sürüm notları ve mevcut platform indirmeleri korunur.

Henüz yayımlanmamış sürüm veya dosya için sahte indirme bağlantısı eklemeyin. İlk gerçek sürüm çıkana kadar indirme düğmeleri yayın beklediğini gösterir.

`site/data/releases.json` yalnızca GitHub API erişilemediğinde kullanılacak yedek veri kaynağıdır.

## Ücretsiz altyapı

- Cloudflare Pages: statik web sitesi.
- GitHub Releases (`Veyrath-Web`): oyun dosyaları ve sürüm arşivi; oyun kaynak kodundan ayrı.
- GitHub Actions: gerektiğinde otomatik yayınlama iş akışları.
- Supabase: oyun tarafındaki hesap/veri altyapısı; bu web sitesi henüz Supabase'e bağlanmaz.