# BEUBlog - Firebase Tabanlı Blog Platformu

Bu proje, NoSQL ve Web Tabanlı Programlama dersi kapsamında geliştirilmiş bir blog platformudur.

## Kullanılan Teknolojiler

- **Frontend:** React, Tailwind CSS, Lucide React, Framer Motion
- **Backend:** Firebase (Auth, Firestore, Storage)

## Kurulum Adımları

1. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```

2. `.env` dosyasını oluşturun ve Firebase yapılandırma bilgilerinizi ekleyin:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

3. Uygulamayı başlatın:
   ```bash
   npm run dev
   ```

## Firebase Güvenlik Kuralları (Security Rules)

### Firestore Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Kullanıcı dökümanları
    match /users/{userId} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Blog yazıları
    match /posts/{postId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && request.auth.uid == resource.data.authorId;
      
      // Yorumlar alt koleksiyonu
      match /comments/{commentId} {
        allow read: if true;
        allow create: if request.auth != null;
        // Yorumu hem yorum sahibi hem de yazı sahibi silebilir
        allow delete: if request.auth != null && (
          request.auth.uid == resource.data.authorId || 
          request.auth.uid == get(/databases/$(database)/documents/posts/$(postId)).data.authorId
        );
      }
    }
  }
}
```

## Özellikler

- **Auth:** Kayıt ol, Giriş yap, Çıkış yap.
- **CRUD:** Yazı oluşturma, düzenleme, silme (yetki kontrolü ile).
- **Görsel:** Dış bağlantı (URL) üzerinden kapak görseli ekleme.
- **Etkileşim:** Yorum yapma, beğenme sistemi.
- **Arama:** Başlık ve etiket bazlı arama ve filtreleme.
