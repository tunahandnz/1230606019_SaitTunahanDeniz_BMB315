# Poliklinik Randevu Sistemi (BMB315)

Bu proje, BMB315 Web Programlama dersi kapsamında geliştirilmiş tam yığın (full-stack) bir poliklinik randevu yönetim uygulamasıdır.

- **Öğrenci:** Sait Tunahan Deniz
- **Öğrenci No:** 1230606019
- **GitHub Deposu:** https://github.com/tunahandnz/1230606019_SaitTunahanDeniz_BMB315

## Kullanılan Teknolojiler

- **Backend:** Node.js, Express.js, Sequelize ORM, MySQL, JWT, bcrypt, express-validator, Helmet, CORS
- **Frontend:** React (Vite), React Router DOM, Axios, Context API
- **Test & CI:** Jest, Supertest, GitHub Actions (`.github/workflows/ci.yml`)

## Veritabanı Yapısı

Proje 4 ilişkili tablo ve Sequelize migration dosyalarından oluşur:
- `Poliklinik`
- `Doktor`
- `Hasta`
- `Randevu`

## Kurulum ve Çalıştırma

### 1. Backend
```bash
cd backend
npm install
