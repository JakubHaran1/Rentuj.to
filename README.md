# Rentuj.to

**Rentuj.to** to system wspierający długoterminowy najem mieszkań. Projekt
został przygotowany przez **Jakuba Harania** jako projekt pracy inżynierskiej.

Aplikacja umożliwia właścicielom publikowanie i zarządzanie ofertami najmu, a
poszukującym mieszkań — ich wyszukiwanie, filtrowanie, przeglądanie na mapie
oraz zapisywanie do ulubionych. Docelowo platforma ma również wspierać
wystawianie opinii i ocen dotyczących wynajmujących i właścicieli.

> **Uwaga:** moduł opinii i ocen opisuje cel docelowy systemu, ale nie został
> jeszcze zaimplementowany w prezentowanym Etapie I.

## Spis treści

- [Najważniejsze funkcje](#najważniejsze-funkcje)
- [Zakres Etapu I](#zakres-etapu-i)
- [Architektura](#architektura)
- [Technologie](#technologie)
- [Uruchomienie w Dockerze](#uruchomienie-w-dockerze)
- [Uruchomienie lokalne](#uruchomienie-lokalne)
- [Konfiguracja środowiska](#konfiguracja-środowiska)
- [Endpointy API](#endpointy-api)
- [Najważniejsze formaty danych](#najważniejsze-formaty-danych)
- [Testy i kontrola jakości](#testy-i-kontrola-jakości)
- [Dalszy rozwój](#dalszy-rozwój)

## Najważniejsze funkcje

### Użytkownicy

- rejestracja konta właściciela lub wynajmującego,
- aktywacja konta przez wiadomość e-mail,
- ponowne wysłanie linku aktywacyjnego,
- logowanie za pomocą tokenów JWT,
- odświeżanie tokenu dostępowego,
- wylogowanie po stronie aplikacji klienckiej,
- przypomnienie i zmiana hasła,
- edycja danych profilu,
- zmiana adresu e-mail z jego ponownym potwierdzeniem,
- dodawanie i zmienianie zdjęcia profilowego.

### Oferty najmu

- dodawanie, edycja i usuwanie ofert,
- obsługa podstawowych danych mieszkania, adresu, ceny i opisu,
- dodawanie i aktualizacja galerii do 10 zdjęć,
- automatyczna konwersja zdjęć do formatu WebP,
- ustawianie kolejności zdjęć oraz zdjęcia głównego,
- przypisywanie dodatkowych cech ofert, np. wyposażenia,
- przeglądanie własnych ogłoszeń,
- filtrowanie i wyszukiwanie aktywnych ofert,
- prezentacja szczegółów oferty wraz z danymi właściciela,
- wyświetlanie ofert na interaktywnej mapie,
- zapisywanie ofert do ulubionych w pamięci przeglądarki,
- historia ostatnio oglądanych ofert.

## Zakres Etapu I

Poniższa tabela pokazuje stan implementacji wymagań przekazanych dla Etapu I.

| ID    | Wymaganie                                                 | Stan                                 |
| ----- | --------------------------------------------------------- | ------------------------------------ |
| WF-01 | Rejestracja użytkownika                                   | Zrealizowane                         |
| WF-02 | Potwierdzenie adresu e-mail                               | Zrealizowane                         |
| WF-03 | Logowanie oraz wylogowanie użytkownika                    | Zrealizowane                         |
| WF-04 | Przypomnienie hasła                                       | Zrealizowane                         |
| WF-05 | Dodawanie zdjęcia profilowego                             | Zrealizowane                         |
| WF-06 | Zarządzanie profilem użytkownika                          | Zrealizowane                         |
| WF-07 | Dodawanie, edycja i usuwanie ofert najmu                  | Zrealizowane                         |
| WF-08 | Dodawanie, edycja i usuwanie zdjęć mieszkań               | Zrealizowane                         |
| WF-09 | Wyszukiwanie ofert z filtrami lokalizacji, ceny i metrażu | Zrealizowane                         |
| WF-10 | Porównywanie ofert wynajmu                                | Planowane                            |
| WF-11 | Wyświetlanie ofert na mapie                               | Zrealizowane                         |
| WF-12 | Szczegóły oferty i informacje o wynajmującym/właścicielu  | Zrealizowane                         |
| WF-13 | Dodawanie ofert do ulubionych                             | Zrealizowane po stronie przeglądarki |

### Ograniczenia obecnej wersji

- Ulubione oferty są przechowywane w `localStorage`.
- Opinie i oceny właścicieli oraz najemców są przewidziane jako dalszy etap.
- Wiadomości e-mail w konfiguracji deweloperskiej są zapisywane do plików w
  katalogu `backend/logs`, zamiast być wysyłane przez zewnętrzny serwer SMTP.
  Docelowo planowana jest obsługa wysyłki emaili przez zewnętrzną usługę wysyłkową - Resend
- Interfejs mapy ogranicza aktualnie przeglądanie do przybliżonego obszaru
  Europy.

## Architektura

Projekt ma architekturę klient-serwer:

```text
Rentuj.to
├── frontend/             aplikacja React
├── backend/
│   ├── apps/users/       użytkownicy, autoryzacja i profil
│   ├── apps/rentals/     oferty, zdjęcia, filtry i mapa
│   ├── common/           współdzielone funkcje
│   └── config/           konfiguracja Django
└── docker-compose.yaml
```

Frontend komunikuje się z backendem przez REST API. Backend korzysta z
PostgreSQL, a Redis jest skonfigurowany jako broker dla Celery.

Pliki użytkowników i mieszkań są przechowywane w katalogu `backend/media`.

## Technologie

### Backend

- Python 3.13
- Django 6.1
- Django REST Framework
- Simple JWT
- PostgreSQL 17
- Celery i Redis
- Pillow
- django-filter

### Frontend

- Node.js 22
- React 19
- TypeScript 6
- Vite 8
- React Router
- Axios
- Tailwind CSS 4
- Leaflet i OpenStreetMap
- React Hook Form
- Vitest i ESLint

### Usługi zewnętrzne

- Geoapify — geokodowanie adresów i autouzupełnianie lokalizacji,
- OpenStreetMap — warstwa mapy.

## Uruchomienie w Dockerze

### Wymagania

- Docker Desktop lub Docker Engine,
- Docker Compose.

### 1. Utworzenie konfiguracji

Utwórz w katalogu głównym projektu plik `.env`:

```dotenv
SECRET_KEY=replace-with-a-long-random-secret
DJANGO_DEBUG=True

POSTGRES_DB=rentuj
POSTGRES_USER=rentuj
POSTGRES_PASSWORD=change-this-password

DB_NAME=rentuj
DB_USER=rentuj
DB_PASSWORD=change-this-password
DB_HOST=db
DB_PORT=5432

REDIS_URL=redis://redis:6379/0
FRONTEND_URL=http://localhost:5173
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
VITE_API_BASE_URL=http://localhost:8000/api
```

W celu uruchomienia wyszukiwania lokalizacji należy dodatkowo utworzyć plik
`frontend/.env`:

```dotenv
VITE_API_BASE_URL=http://localhost:8000/api
VITE_GEO_API_KEY=your-geoapify-api-key
```

Klucz Geoapify można utworzyć w serwisie [Geoapify](https://www.geoapify.com/).

### 2. Uruchomienie kontenerów

```powershell
docker compose up --build
```

Usługi powinny być dostępne pod adresami:

- frontend: <http://localhost:5173>,
- backend API: <http://localhost:8000/api>,
- panel administracyjny Django: <http://localhost:8000/admin>,
- PostgreSQL: `localhost:5432`.

### 3. Migracje bazy danych

W drugim terminalu wykonaj:

```powershell
docker compose exec backend python manage.py migrate
```

Opcjonalnie można utworzyć administratora:

```powershell
docker compose exec backend python manage.py createsuperuser
```

### Zatrzymanie środowiska

```powershell
docker compose down
```

Aby dodatkowo usunąć wolumeny z bazą i Redisem:

```powershell
docker compose down -v
```

## Uruchomienie lokalne

Uruchomienie lokalne wymaga działających instancji PostgreSQL i Redis oraz
poniższych wersji narzędzi:

- Python 3.13,
- Node.js 22 z npm.

### Backend

```powershell
cd backend
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Backend będzie dostępny pod adresem <http://localhost:8000>.

W przypadku uruchamiania zewnętrznie poza Dockerem ustaw w pliku `.env`
adres bazy zgodny z lokalną konfiguracją, np. `DB_HOST=localhost`.

Opcjonalne uruchomienie workera Celery:

```powershell
cd backend
celery -A config worker --loglevel=info
```

W obecnej wersji Celery stanowi przygotowaną infrastrukturę dla przyszłych
zadań asynchronicznych.

### Frontend

W drugim terminalu:

```powershell
cd frontend
npm ci
npm run dev
```

Frontend będzie dostępny pod adresem <http://localhost:5173>.

## Konfiguracja środowiska

Najważniejsze zmienne używane przez backend:

| Zmienna                | Opis                              |
| ---------------------- | --------------------------------- |
| `SECRET_KEY`           | sekret Django                     |
| `DJANGO_DEBUG`         | tryb debugowania                  |
| `DB_NAME`              | nazwa bazy PostgreSQL             |
| `DB_USER`              | użytkownik PostgreSQL             |
| `DB_PASSWORD`          | hasło PostgreSQL                  |
| `DB_HOST`              | host bazy, domyślnie `db`         |
| `DB_PORT`              | port PostgreSQL, domyślnie `5432` |
| `REDIS_URL`            | adres brokera Redis               |
| `FRONTEND_URL`         | adres używany w linkach e-mail    |
| `CORS_ALLOWED_ORIGINS` | dozwolone źródła CORS             |

Najważniejsze zmienne frontendu:

| Zmienna             | Opis                                                    |
| ------------------- | ------------------------------------------------------- |
| `VITE_API_BASE_URL` | bazowy adres API, domyślnie `http://localhost:8000/api` |
| `VITE_GEO_API_KEY`  | klucz API Geoapify                                      |

## Endpointy API

Bazowy adres API: `/api`.

Tokeny JWT należy przekazywać w chronionych żądaniach w nagłówku:

```http
Authorization: Bearer <access_token>
```

Endpointy routera nie wymagają ukośnika na końcu adresu.

### Użytkownicy i uwierzytelnianie

| Metoda   | Endpoint                                     | Opis                                    |
| -------- | -------------------------------------------- | --------------------------------------- |
| `POST`   | `/api/users`                                 | Rejestracja użytkownika                 |
| `GET`    | `/api/users`                                 | Lista użytkowników                      |
| `GET`    | `/api/users/{id}`                            | Dane użytkownika                        |
| `PATCH`  | `/api/users/{id}`                            | Edycja danych profilu                   |
| `PUT`    | `/api/users/{id}`                            | Pełna aktualizacja profilu              |
| `DELETE` | `/api/users/{id}`                            | Usunięcie użytkownika                   |
| `POST`   | `/api/users/token`                           | Logowanie i utworzenie pary tokenów JWT |
| `POST`   | `/api/users/token/refresh`                   | Odświeżenie tokenu                      |
| `GET`    | `/api/users/me`                              | Dane zalogowanego użytkownika           |
| `POST`   | `/api/users/activate/{uidb64}/{token}`       | Aktywacja konta                         |
| `POST`   | `/api/users/activate-resend/{uidb64}`        | Ponowne wysłanie aktywacji              |
| `POST`   | `/api/users/password/forget-password`        | Żądanie resetu hasła                    |
| `POST`   | `/api/users/password/reset/{uidb64}/{token}` | Ustawienie nowego hasła                 |
| `POST`   | `/api/users/change-email/{uidb64}/{token}`   | Potwierdzenie nowego e-maila            |
| `POST`   | `/api/users/change-email-resend/{uidb64}`    | Ponowne wysłanie potwierdzenia          |

### Oferty najmu

| Metoda   | Endpoint                     | Opis                                |
| -------- | ---------------------------- | ----------------------------------- |
| `GET`    | `/api/rentals/listings`      | Lista aktywnych ofert i filtrowanie |
| `POST`   | `/api/rentals/listings`      | Dodanie oferty wraz ze zdjęciami    |
| `GET`    | `/api/rentals/listings/{id}` | Szczegóły oferty                    |
| `PUT`    | `/api/rentals/listings/{id}` | Pełna aktualizacja oferty           |
| `PATCH`  | `/api/rentals/listings/{id}` | Częściowa aktualizacja oferty       |
| `DELETE` | `/api/rentals/listings/{id}` | Usunięcie własnej oferty            |
| `GET`    | `/api/rentals/listings/map`  | Oferty z podanych granic mapy       |

Dostępne filtry listy:

```text
search=<miasto lub ulica>
owner_id=<UUID użytkownika>
floor_number=<liczba>
number_of_levels=<liczba>
number_of_rooms=<liczba>
square_meters__gte=<minimalny metraż>
building_type=<typ budynku>
price=<dokładna cena>
price__lte=<maksymalna cena>
filter=<id cechy>:<wartość>
```

Przykład:

```http
GET /api/rentals/listings?search=Warszawa&price__lte=4000&square_meters__gte=40&filter=1:1
```

Parametr `filter` może wystąpić wielokrotnie. Wartość `1` oznacza cechę
wymaganą, `0` neutralną, a `-1` wykluczoną.

### Mapa

Endpoint mapy wymaga czterech parametrów:

```http
GET /api/rentals/listings/map?south=51.5&north=53.0&west=19.0&east=22.5
```

Odpowiedź zawiera podstawowe dane oferty, współrzędne, opis oraz przypisane
filtry.

### Zdjęcia mieszkań i katalog filtrów

| Metoda      | Endpoint                          | Opis                               |
| ----------- | --------------------------------- | ---------------------------------- |
| `GET`       | `/api/rentals/property-imgs`      | Lista zdjęć                        |
| `POST`      | `/api/rentals/property-imgs`      | Dodanie zdjęcia do własnej oferty  |
| `GET`       | `/api/rentals/property-imgs/{id}` | Szczegóły zdjęcia                  |
| `PUT/PATCH` | `/api/rentals/property-imgs/{id}` | Aktualizacja zdjęcia               |
| `DELETE`    | `/api/rentals/property-imgs/{id}` | Usunięcie zdjęcia                  |
| `GET`       | `/api/rentals/filters`            | Dostępne nazwy dodatkowych filtrów |
| `GET`       | `/api/rentals/filters/{id}`       | Szczegóły filtra                   |

Operacje modyfikujące katalog filtrów są dostępne administracyjnie.

## Najważniejsze formaty danych

### Tworzenie lub aktualizacja oferty

Frontend wysyła żądanie `multipart/form-data` zawierające dwa pola tekstowe:

- `listing` — obiekt JSON z danymi oferty,
- `images` — tablica JSON opisująca kolejność i źródło zdjęć.

Każdy plik należy dodać pod kluczem wskazanym przez `file_key`.

Przykład:

```text
listing = {
  "title": "Mieszkanie w centrum",
  "city": "Warszawa",
  "street": "Marszałkowska",
  "home_number": 10,
  "floor_number": 2,
  "number_of_levels": 1,
  "number_of_rooms": 2,
  "square_meters": 48.5,
  "building_type": "APARTMENT_BUILDING",
  "price": 3200,
  "description": "Przestronne mieszkanie po remoncie.",
  "latitude": 52.2297,
  "longitude": 21.0122,
  "filters": [
    { "pk": 1, "value": 1 }
  ]
}

images = [
  { "file_key": "photo-0", "is_main": true },
  { "file_key": "photo-1", "is_main": false }
]
```

Następnie pliki są przekazywane jako osobne pola `photo-0`, `photo-1` itd.

Wygenerowane zdjęcia:

- mogą mieć format JPEG, PNG lub WebP,
- mogą mieć wymiary do 4000 × 4000 px,
- są skalowane i konwertowane do WebP,
- mają limit 10 sztuk na ofertę.

## Testy i kontrola jakości

### Backend

```powershell
cd backend
python manage.py test
```

Testy obejmują m.in. rejestrację i aktywację konta, zmianę e-maila, reset
hasła, obsługę zdjęć profilowych, uprawnienia do ofert oraz filtrowanie
zapisów na mapie.

### Frontend

```powershell
cd frontend
npm run test
npm run lint
npm run build
```

## Dalszy rozwój

Kolejne planowane obszary rozwoju projektu to:

1. porównywanie wybranych ofert,
2. moduł opinii i ocen dla wynajmujących oraz właścicieli,
3. synchronizacja ulubionych ofert z kontem użytkownika,
4. komunikator między użytkownikami,
5. obsługa umów i rozwiązywanie sporów,
6. środowisko produkcyjne z zewnętrznym dostawcą poczty,
7. dalsze usprawnienia bezpieczeństwa, walidacji i obsługi błędów.

---

Autor: **Jakub Haran**

Typ projektu: **praca inżynierska**
