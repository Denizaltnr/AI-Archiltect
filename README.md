# AI Karar Simülasyon Platformu

  Kullanıcıların senaryolar oluşturup kararlar aldığı, sistemin ise **LLM (Büyük Dil Modeli)** ve **Monte Carlo olasılıksal modelleme** kullanarak sonuçları simüle ettiği, yapay zeka destekli interaktif bir karar motoru.

  ---

  ## Proje Hakkında

  Bu platform, iş dünyası kararlarını, yatırım stratejilerini ve stratejik seçimleri analiz etmek için tasarlanmıştır. Kullanıcılar farklı senaryolar oluşturabilir, kararlar alabilir ve bu kararların olası sonuçlarını Monte Carlo simülasyonu ile görebilir. Yapay zeka destekli analiz, 6 aylık projeksiyon, risk değerlendirmesi ve stratejik tavsiyeler sunar.

  ---

  ## Kullanılan Teknolojiler

  ### Backend
  | Teknoloji | Sürüm | Kullanım Amacı |
  |-----------|-------|----------------|
  | **Python** | 3.11 | Ana programlama dili |
  | **FastAPI** | - | RESTful API framework |
  | **Uvicorn** | - | ASGI web sunucusu |
  | **SQLAlchemy** | - | ORM (Veritabanı yönetimi) |
  | **PostgreSQL** | - | İlişkisel veritabanı |
  | **PyJWT** | - | JWT token oluşturma ve doğrulama |
  | **bcrypt** | - | Şifre hashleme |
  | **httpx** | - | Asenkron HTTP istemcisi (AI API çağrıları) |
  | **NumPy** | - | Monte Carlo simülasyonu için sayısal hesaplamalar |

  ### Frontend
  | Teknoloji | Sürüm | Kullanım Amacı |
  |-----------|-------|----------------|
  | **Next.js** | 15 | React tabanlı full-stack framework (App Router) |
  | **TypeScript** | - | Tip güvenli JavaScript |
  | **Tailwind CSS** | v4 | Utility-first CSS framework |
  | **Recharts** | - | Grafik ve veri görselleştirme |
  | **Axios** | - | HTTP istemcisi (API çağrıları) |

  ### Yapay Zeka
  | Teknoloji | Kullanım Amacı |
  |-----------|----------------|
  | **Mistral AI API** | LLM tabanlı projeksiyon, risk analizi ve tavsiye üretimi |
  | **Fallback Algoritması** | API anahtarı yoksa algoritmik analiz üretimi |

  ---

  ## Özellikler

  - **JWT Kimlik Doğrulama**: Kayıt olma, giriş yapma ve güvenli oturum yönetimi
  - **Senaryo Yönetimi**: 5 hazır senaryo + özel senaryo oluşturma (yatırım, gayrimenkul, iş, strateji, ürün kategorileri)
  - **Monte Carlo Simülasyonu**: 1000 iterasyonlu olasılıksal modelleme
  - **Risk Skorlama**: Otomatik risk endeksi hesaplama ve görsel gösterge (gauge meter)
  - **6 Aylık Projeksiyon Grafikleri**: Recharts ile alan ve çubuk grafikleri (P10, P25, P50, P75, P90 yüzdelik dilimler)
  - **AI Analizi**: Mistral AI ile 6 aylık projeksiyon, risk değerlendirmesi ve stratejik tavsiye
  - **Karar Geçmişi**: Tüm kararların ve sonuçların kronolojik kaydı
  - **Karar Karşılaştırma**: Farklı kararların yan yana metrik karşılaştırması
  - **Topluluk İstatistikleri**: Platform genelindeki kullanıcı ve karar verileri
  - **Çift Dil Desteği**: Türkçe ve İngilizce arayüz + AI analiz çıktıları
  - **Profesyonel Tasarım**: Glassmorphism efektli koyu tema, gradyan aksan renkleri, animasyonlar

  ---

  ## Proje Yapısı

  ```
  ├── backend/
  │   ├── main.py              # FastAPI uygulama giriş noktası, CORS yapılandırması
  │   ├── config.py             # Ortam değişkenleri yapılandırması
  │   ├── database.py           # SQLAlchemy motor ve oturum yönetimi
  │   ├── models.py             # Veritabanı modelleri (User, Scenario, Decision, SimulationResult)
  │   ├── schemas.py            # Pydantic istek/yanıt şemaları
  │   ├── auth.py               # JWT kimlik doğrulama, şifre hashleme
  │   ├── routes.py             # API endpoint'leri
  │   ├── simulation.py         # Monte Carlo simülasyon motoru
  │   ├── ai_service.py         # AI prompt şablonları ve Mistral API entegrasyonu
  │   └── requirements.txt      # Python bağımlılıkları
  ├── frontend/
  │   ├── next.config.ts        # Next.js yapılandırması ve API proxy
  │   ├── package.json          # Node.js bağımlılıkları
  │   ├── tsconfig.json         # TypeScript yapılandırması
  │   ├── postcss.config.mjs    # PostCSS yapılandırması
  │   └── src/
  │       ├── app/
  │       │   ├── globals.css       # Global stiller, animasyonlar, tasarım sistemi
  │       │   ├── layout.tsx        # Kök layout (AuthProvider, LanguageProvider)
  │       │   ├── page.tsx          # Ana sayfa (yönlendirme)
  │       │   ├── login/page.tsx    # Giriş sayfası
  │       │   ├── register/page.tsx # Kayıt sayfası
  │       │   ├── dashboard/page.tsx# Kontrol paneli
  │       │   ├── scenarios/page.tsx# Senaryo seçimi ve oluşturma
  │       │   ├── simulate/page.tsx # Simülasyon arayüzü
  │       │   └── history/page.tsx  # Karar geçmişi
  │       ├── components/
  │       │   ├── Navbar.tsx            # Navigasyon çubuğu
  │       │   ├── RiskMeter.tsx         # Risk göstergesi (yarım daire)
  │       │   ├── SimulationChart.tsx   # Projeksiyon ve dağılım grafikleri
  │       │   ├── ComparisonView.tsx    # Karar karşılaştırma tablosu
  │       │   └── LanguageSwitcher.tsx  # Dil değiştirici
  │       └── lib/
  │           ├── api.ts              # Axios API katmanı
  │           ├── auth-context.tsx    # Kimlik doğrulama context'i
  │           ├── language-context.tsx # Dil context'i
  │           └── translations.ts     # EN/TR çeviri dosyası
  ├── start.sh                  # Başlatma betiği (backend + frontend)
  └── replit.md                 # Proje dokümantasyonu
  ```

  ---

  ## Veritabanı Şeması

  | Tablo | Açıklama |
  |-------|----------|
  | **users** | Kullanıcı bilgileri (id, username, email, password_hash, created_at) |
  | **scenarios** | Senaryolar (id, user_id, title, description, category, initial_capital, initial_risk) |
  | **decisions** | Kararlar (id, user_id, scenario_id, decision_text, decision_type, step_number) |
  | **simulation_results** | Simülasyon sonuçları (expected_value, variance, risk_index, best/worst/median, dağılım, AI analizleri, aylık projeksiyonlar) |

  ---

  ## API Endpoint'leri

  | Metot | Endpoint | Açıklama |
  |-------|----------|----------|
  | POST | `/auth/register` | Yeni kullanıcı kaydı |
  | POST | `/auth/login` | Kullanıcı girişi |
  | GET | `/auth/me` | Oturum bilgisi |
  | GET | `/scenarios` | Kullanıcının senaryolarını listele |
  | POST | `/scenarios` | Yeni senaryo oluştur |
  | GET | `/scenarios/presets/list` | Hazır senaryoları listele |
  | GET | `/scenarios/{id}` | Senaryo detayı |
  | POST | `/simulate` | Simülasyon çalıştır |
  | GET | `/history` | Karar geçmişi |
  | GET | `/history/scenario/{id}` | Senaryoya özel geçmiş |
  | GET | `/community` | Topluluk istatistikleri |

  ---

  ## Kurulum ve Çalıştırma

  ### Gereksinimler
  - Python 3.11+
  - Node.js 18+
  - PostgreSQL veritabanı

  ### Ortam Değişkenleri
  | Değişken | Zorunlu | Açıklama |
  |----------|---------|----------|
  | `DATABASE_URL` | Evet | PostgreSQL bağlantı dizesi |
  | `SESSION_SECRET` | Evet | JWT imzalama anahtarı |
  | `MISTRAL_API_KEY` | Hayır | Mistral AI API anahtarı (yoksa fallback algoritma kullanılır) |

  ### Başlatma
  ```bash
  bash start.sh
  ```
  Bu komut backend'i (port 8000) ve frontend'i (port 5000) aynı anda başlatır.

  ---

  ## Tasarım Sistemi

  - **Tema**: Koyu lacivert arka plan (#050510)
  - **Efektler**: Glassmorphism kartlar (backdrop-blur, yarı saydam kenarlıklar)
  - **Renkler**: İndigo/mor gradyan aksan renkleri
  - **Animasyonlar**: Fade-in, slide-up, stagger gecikmeli geçişler
  - **Responsive**: Tüm ekran boyutlarına uyumlu tasarım

  ---

  ## Lisans

  Bu proje eğitim ve kişisel kullanım amaçlıdır.
  