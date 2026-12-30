
# Uludağ Kayak Kiralama Sistemi

Uludağ'da hizmet veren kayak kiralama işletmeleri için geliştirilmiş web tabanlı kiralama ve yönetim sistemidir.

## Projenin Amacı

Kiralama işlemlerini kolaylaştırmak, ekipman ücretlerini otomatik hesaplamak ve işletmenin günlük gelir takibini yapmasını sağlamak.

## Özellikler

- Kayak takımı, snowboard ve kask kiralama.
- Saatlik, günlük ve haftalık ücret hesaplama.
- Çocuk ekipmanlarında %30 indirim.
- Saatlik kiralama ücretinin günlük fiyatı aşmasını engelleme.
- Birden fazla ekipman için ücret hesaplama.
- Müşteri telefonu ve alınan depozito bilgisini kaydetme.
- Kiralama kayıtlarını listeleme, düzenleme ve iptal etme.
- İade takibi ("Kirada" / "Teslim edildi").
- Şu an kirada olan ekipman sayısını görüntüleme.
- Ekipman fiyat listesini görüntüleme.
- Günlük toplam kiralama sayısını görüntüleme.
- Günlük ciro hesaplama.
- En çok kiralanan ekipmanı görüntüleme.
- Tarayıcı LocalStorage ile kayıtları saklama.
- Mobil uyumlu kullanıcı arayüzü.

## Kullanılan Teknolojiler

- HTML5
- CSS3
- JavaScript
- LocalStorage
- GitHub Pages

## Fiyat Tarifeleri

| Ekipman | Saatlik | Günlük | Haftalık |
|---|---:|---:|---:|
| Kayak Takımı | 150 TL | 600 TL | 3.000 TL |
| Snowboard | 180 TL | 700 TL | 3.500 TL |
| Kask | - | 50 TL | - |

Çocuk ekipmanlarında %30 indirim uygulanmaktadır.

## Kurulum ve Çalıştırma

Kurulum gerektirmez. Depoyu indirin ve `index.html` dosyasını tarayıcıda açın.

```bash
git clone https://github.com/yagmur096/Uludag-Kayak-Kiralama.git
```

## Kullanım

1. **Yeni Kiralama** formunda müşteri ve ekipman bilgilerini girin.
2. Hesaplanan ücreti kontrol edip **Kiralamayı Kaydet** butonuna basın.
3. Ekipman geri geldiğinde **Kirada** butonuna tıklayarak teslim alındı olarak işaretleyin.
4. Gün sonunda **Gün Sonu Raporu** bölümünü inceleyin.

## Dosya Yapısı

| Dosya | Görevi |
|---|---|
| `index.html` | Sayfa yapısı |
| `style.css` | Tasarım ve mobil uyum |
| `script.js` | Fiyat hesaplama, kayıtlar ve raporlar |

Fiyatlar `script.js` dosyasındaki `prices` bölümünden değiştirilebilir.

## Sınırlamalar

- Kayıtlar yalnızca kullanılan tarayıcıda saklanır; cihazlar arasında paylaşılmaz. Tarayıcı verileri silinirse kayıtlar da silinir.
- Panelde kullanıcı girişi yoktur.

## Canlı Site

https://yagmur096.github.io/Uludag-Kayak-Kiralama/

## Geliştirici

Uludağ Kayak Kiralama Web Projesi

