# ShareShelf — Proje Özellikleri

ShareShelf, kullanıcıların kitaplarını kişisel kütüphanelerinde yönetebildiği, diğer kullanıcılarla ücretsiz kitap paylaşabildiği ve kitap toplulukları aracılığıyla etkileşim kurabildiği bir kitap paylaşım platformudur.

## 1. Kitap Sistemi

1. Kullanıcılar sisteme kitap ekleyebilir.
2. Eklenen kitapların bilgileri veritabanında saklanır.
3. Kitap ekleme sırasında Gemini API kullanılarak kitap açıklaması oluşturulabilir.
4. Kullanıcılar kitaplar için okuma listesi oluşturabilir.
5. Kullanıcılar okumak istedikleri kitapları "Okumak İstediklerim" listesine ekleyebilir.
6. Kullanıcılar okuma listelerindeki kitapları görüntüleyebilir, düzenleyebilir ve listelerinden kaldırabilir.

## 2. Kişisel Kütüphane

1. Her kullanıcının kendisine ait bir kütüphanesi bulunur.
2. Kullanıcılar sahip oldukları kitapları kişisel kütüphanelerine ekleyebilir.
3. Kullanıcılar kişisel kütüphanelerindeki kitapları görüntüleyebilir ve yönetebilir.
4. Kullanıcılar kütüphanelerindeki kitapların okuma durumlarını güncelleyebilir.

## 3. Kitap Toplulukları

1. Kullanıcılar yeni kitap toplulukları oluşturabilir.
2. Topluluklar herkese açık veya özel olarak oluşturulabilir.
3. Kullanıcılar herkese açık topluluklara katılabilir.
4. Özel topluluklara katılmak isteyen kullanıcılar katılım isteği gönderebilir.
5. Topluluk sahibi ve yöneticileri katılım isteklerini kabul veya reddedebilir.
6. Topluluk sahibi üyelere yönetici rolü verebilir veya yönetici rolünü kaldırabilir.
7. Topluluk sahibi topluluk bilgilerini düzenleyebilir ve topluluğu silebilir.
8. Topluluk üyeleri topluluktan ayrılabilir.
9. Topluluk üyeleri topluluk içerisinde kitaplar hakkında sohbet edebilir.
10. Topluluk içerisinde kitap oylamaları oluşturulabilir.
11. Topluluk sahibi ve yöneticileri kitap oylamaları oluşturabilir.
12. Oylama oluşturulurken başlık, başlangıç ve bitiş tarihleri ile birden fazla kitap seçeneği belirlenebilir.
13. Topluluk üyeleri oluşturulan oylamalara katılarak kitaplar için oy kullanabilir.

## 4. Fiziksel Kitap Paylaşımı

1. Kullanıcılar sahip oldukları fiziksel kitapları paylaşılabilir olarak sisteme ekleyebilir.
2. Diğer kullanıcılar paylaşılabilir kitapları görüntüleyebilir.
3. Kullanıcılar başka kullanıcıların kitapları için ödünç alma talebi gönderebilir.
4. Kitap sahipleri gelen ödünç alma taleplerini görüntüleyebilir ve talepleri kabul veya reddedebilir.
5. Kullanıcılar kendilerine gelen ve gönderdikleri ödünç alma taleplerini takip edebilir.
6. Kullanıcılar kitap paylaşımıyla ilgili işlemlerini ve mevcut ödünç verme durumlarını görüntüleyebilir.
7. Kullanıcılar kitap paylaşımıyla ilgili diğer kullanıcılarla mesajlaşabilir.
8. Mesajlaşma konuşmaları kullanıcı bazında silinebilir ve daha sonra tekrar görüntülenebilir.
9. Ödünç verme sürecinde kitap ve talep durumları sistem üzerinde takip edilir.
10. Ödünç verilen kitapların paylaşım durumu güncellenir.

## 5. Kullanıcı Profili

1. Kullanıcılar kendi profil bilgilerini görüntüleyebilir.
2. Kullanıcılar kişisel kütüphanelerini ve paylaştıkları kitapları profillerinde görüntüleyebilir.
3. Kullanıcılar kendi paylaştıkları kitapları yönetebilir.
4. Ödünç verme durumunda olmayan kitap paylaşımları düzenlenebilir veya kaldırılabilir.

## 6. Teknik Özellikler

1. Uygulamanın backend tarafı Spring Boot kullanılarak geliştirilmiştir.
2. Veritabanı yönetiminde MySQL kullanılmaktadır.
3. Kullanıcı kimlik doğrulama işlemlerinde JWT tabanlı kimlik doğrulama kullanılmaktadır.
4. DTO ve MapStruct kullanılarak veri aktarım işlemleri yönetilmektedir.
5. Kitap açıklaması oluşturmak için Gemini API entegrasyonu bulunmaktadır.
6. Kullanıcı ve topluluk işlemleri yetkilendirme kurallarına göre gerçekleştirilmektedir.
