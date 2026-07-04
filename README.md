# BANQUE+

Application bancaire moderne construite avec Laravel 12, React, Vite, TailwindCSS et MySQL.

## Fonctionnalites

- Authentification JWT avec roles `admin`, `manager`, `agent`
- Dashboard analytique avec cartes statistiques et graphiques interactifs
- CRUD clients, comptes bancaires et prets
- Operations bancaires : depots, retraits, virements atomiques
- Audit des operations sensibles
- Rapports PDF et export CSV compatible Excel
- Interface responsive avec sidebar sombre et dark mode

## Structure

```text
app/
  Http/Controllers/Api   API REST BANQUE+
  Http/Middleware        Middleware JWT
  Models                 User, Customer, Account, Transaction, Loan, AuditLog
  Services               JWT et audit
database/
  migrations             Schema MySQL
  seeders                Donnees de demonstration
resources/
  js/app.jsx             Frontend React SPA
  css/app.css            TailwindCSS
  views                  Vue Laravel et rapport PDF
routes/
  api.php                Endpoints REST securises
  web.php                Point d'entree React
```

## Installation

```powershell
cd C:\laragon\www\Banque
C:\laragon\bin\php\php-8.3.30-Win32-vs16-x64\php.exe C:\laragon\bin\composer\composer.phar install
npm.cmd install
C:\laragon\bin\php\php-8.3.30-Win32-vs16-x64\php.exe artisan key:generate
```

Creer une base MySQL nommee `banque_plus`, puis lancer :

```powershell
C:\laragon\bin\php\php-8.3.30-Win32-vs16-x64\php.exe artisan migrate --seed
npm.cmd run build
```

## Developpement

Dans deux terminaux :

```powershell
C:\laragon\bin\php\php-8.3.30-Win32-vs16-x64\php.exe artisan serve
npm.cmd run dev
```

Ouvrir `http://127.0.0.1:8000`.

Compte demo :

- Email : `admin@banqueplus.test`
- Mot de passe : `password`

## API principale

- `POST /api/auth/login`
- `GET /api/dashboard`
- `api/customers`
- `api/accounts`
- `GET /api/transactions`
- `POST /api/transactions/deposit`
- `POST /api/transactions/withdraw`
- `POST /api/transactions/transfer`
- `api/loans`
- `GET /api/reports/transactions.pdf`
- `GET /api/reports/transactions.csv`
- `GET /api/audit-logs`

Tous les endpoints, sauf login, attendent `Authorization: Bearer <token>`.

## Notes

L'export Excel est fourni en CSV compatible Excel parce que l'extension PHP `zip` n'est pas active dans l'installation Laragon detectee. Active `zip` dans `php.ini` si tu veux ensuite basculer vers un vrai XLSX avec PhpSpreadsheet ou Laravel Excel.
