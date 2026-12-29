# ShareShelf Mobile

ShareShelf mobil uygulaması Expo SDK 58, React Native ve TypeScript ile geliştirilmiştir. Web uygulamasındaki renk paletini ve ürün yapısını takip eder.

## Özellikler

- Gerçek backend verileriyle kitap keşfi ve arama
- E-posta ve şifre ile kayıt ve giriş
- Güvenli cihaz depolamasıyla oturumun korunması
- Kitap kataloğuna kitap ekleme ve kitap paylaşma
- Toplulukları görüntüleme, katılma ve topluluk içi sohbet
- Kitap oylamalarını görüntüleme ve oy kullanma
- Ödünç taleplerini kabul etme, reddetme, teslim ve iade adımları
- Ödünç işlemlerine bağlı kullanıcı sohbetleri
- Premium koleksiyonları görüntüleme ve ödeme sayfasına geçiş

## Tasarım

- Arka plan: #FDFBF7
- Ana renk: #1B4332
- Vurgu: #D97706
- Kenarlık: #E9E2D9
- Metin: #1F2937

## Kurulum

1. Node.js 22.13 veya üzeri ve npm kurulu olmalıdır.
2. Bu klasörde terminal açın.
3. Bağımlılıkları kurun:

```bash
npm install
```

4. `.env.example` dosyasını `.env` olarak kopyalayın. Gerekirse `EXPO_PUBLIC_API_URL` değerini backend adresinizle değiştirin.
5. Uygulamayı başlatın:

```bash
npx expo start
```

6. Android cihazda Expo Go ile QR kodu okutun.

## API

Uygulama Spring Boot backend'ine bağlanır. Temel servisler:

- `/api/auth`
- `/api/books`
- `/api/book-shares`
- `/api/communities`
- `/api/borrowings`
- `/api/conversations`
- `/api/premium-collections`

Giriş token'ı ve yenileme token'ı cihazın güvenli depolama alanında saklanır. Erişim token'ı süresi dolduğunda yenileme endpoint'i kullanılır.

Kitap, kullanıcı, paylaşım ve topluluk kayıtları örnek verilerden değil backend'den yüklenir.
