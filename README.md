# Portfolio Backend API

## Beschrijving

Dit project is een backend API voor mijn portfolio. De API is gebouwd met ASP.NET Core Minimal API, Entity Framework Core, SQL Server en ASP.NET Core Identity.

De API bevat functionaliteit voor:
- Projecten bekijken, toevoegen, aanpassen en verwijderen.
- Blogposts bekijken, toevoegen, aanpassen en verwijderen.
- Gebruikers registreren en inloggen.
- Autorisatie op basis van de rollen Gast, Editor en Admin.

## Benodigdheden

Om het project lokaal te starten heb je nodig:
- .NET SDK
- SQL Server
- SQL Server Management Studio (SSMS)
- Visual Studio of Visual Studio Code

## Database configureren

De API gebruikt SQL Server als database.

De connection string staat in `Portfolio/appsettings.json`, onder `ConnectionStrings`:

```json
{
  "ConnectionStrings": {
    "PortfolioDatabase": "JaydenSmink\SQLEXPRESS02;Database=PortfolioDB;Trusted_Connection=True;TrustServerCertificate=True;"
  }
}
```

De database heet `PortfolioDB`.

## Applicatie starten

1. Open de repository in Visual Studio of Visual Studio Code.
2. Controleer of de connection string naar jouw SQL Server verwijst.
3. Open een terminal in de hoofdmap van de repository.
4. Start de API met:

```bash
dotnet run --project Portfolio
```

Bij het starten past de applicatie automatisch de bestaande Entity Framework Core-migraties toe en maakt zij de rollen Gast, Editor en Admin aan als deze nog niet bestaan.

De Swagger-interface is vervolgens beschikbaar via de URL die in de terminal wordt getoond, gevolgd door `/swagger/index.html`.

## Database migraties

De database wordt bij het starten van de applicatie bijgewerkt met `Database.MigrateAsync()`.

Migraties kunnen ook handmatig worden toegepast vanuit de hoofdmap van de repository:

```bash
dotnet ef database update --project Portfolio --startup-project Portfolio
```

## Gebruikers en rollen

De applicatie gebruikt ASP.NET Core Identity voor gebruikersbeheer.

### Gebruiker registreren

Een nieuwe gebruiker kan worden aangemaakt via de `/register`-route in Swagger.

Bij registratie krijgt iedere nieuwe gebruiker automatisch de rol `Gast`.

### Inloggen

Gebruikers kunnen inloggen via de `/login`-route in Swagger.

Bij een succesvolle login wordt een authenticatiecookie aangemaakt. Na een wijziging van de rol moet de gebruiker opnieuw inloggen.

### Lokaal een gebruiker de rol Editor of Admin geven

Editor- en Admin-rollen worden lokaal handmatig toegekend via SQL Server Management Studio.

1. Registreer eerst een gebruiker via `/register`.
2. Open de database `PortfolioDB` in SSMS.
3. De gebruiker is terug te vinden in `AspNetUsers`.
4. De beschikbare rollen staan in `AspNetRoles`.
5. De koppelingen tussen gebruikers en rollen staan in `AspNetUserRoles`.

Gebruik bijvoorbeeld onderstaande query om een gebruiker de rol Editor te geven:

```sql
INSERT INTO AspNetUserRoles (UserId, RoleId)
SELECT u.Id, r.Id
FROM AspNetUsers u
CROSS JOIN AspNetRoles r
WHERE u.Email = 'editor@portfolio.nl'
AND r.Name = 'Editor'
AND NOT EXISTS (
    SELECT 1
    FROM AspNetUserRoles ur
    WHERE ur.UserId = u.Id
    AND ur.RoleId = r.Id
);
```

Vervang het e-mailadres door het e-mailadres van de gewenste gebruiker.

Om de rol Admin toe te kennen, vervang je `Editor` door `Admin`.

Na het aanpassen van de rol moet de gebruiker opnieuw inloggen, zodat de nieuwe rol in de authenticatiecookie wordt verwerkt.

## Autorisatie

De API gebruikt de volgende toegangsregels:

| Gebruiker | GET | POST | PUT | DELETE |
|---|---|---|---|---|
| Niet ingelogd | Toegestaan | 401 | 401 | 401 |
| Gast | Toegestaan | 403 | 403 | 403 |
| Editor | Toegestaan | Toegestaan | Toegestaan | Toegestaan |
| Admin | Toegestaan | Toegestaan | Toegestaan | Toegestaan |

De autorisatie wordt aan de backend afgedwongen. Alleen gebruikers met de rol Editor of Admin mogen projecten en blogposts toevoegen, aanpassen of verwijderen.

## API-routes

### Projecten

| Methode | Route | Toegang | Verwacht resultaat |
|---|---|---|---|
| GET | `/api/projects` | Iedereen | 200 OK |
| GET | `/api/projects/{id}` | Iedereen | 200 OK of 404 Not Found |
| POST | `/api/projects` | Editor/Admin | 201 Created |
| PUT | `/api/projects/{id}` | Editor/Admin | 200 OK of 404 Not Found |
| DELETE | `/api/projects/{id}` | Editor/Admin | 204 No Content of 404 Not Found |

### Blogposts

| Methode | Route | Toegang | Verwacht resultaat |
|---|---|---|---|
| GET | `/api/blogposts` | Iedereen | 200 OK |
| GET | `/api/blogposts/{id}` | Iedereen | 200 OK of 404 Not Found |
| POST | `/api/blogposts` | Editor/Admin | 201 Created |
| PUT | `/api/blogposts/{id}` | Editor/Admin | 200 OK of 404 Not Found |
| DELETE | `/api/blogposts/{id}` | Editor/Admin | 204 No Content of 404 Not Found |

### Authenticatie

| Methode | Route | Beschrijving |
|---|---|---|
| POST | `/register` | Een nieuwe gebruiker registreren |
| POST | `/login` | Inloggen en een authenticatiecookie ontvangen |

## Tests uitvoeren

Voor de integratietests is een apart xUnit-testproject aangemaakt: `Portfolio.Tests`.

De tests gebruiken `WebApplicationFactory` om HTTP-verzoeken naar de API uit te voeren.

De tests gebruiken een aparte database genaamd `PortfolioTestDb`. Deze wordt tijdens de tests opnieuw aangemaakt, zodat de normale database `PortfolioDB` niet wordt gebruikt of verwijderd.

Voer vanuit de hoofdmap van de repository de tests uit met:

```bash
dotnet test
```

### Testoverzicht

| Testmethode | Wat wordt getest |
|---|---|
| `GetProjects_ReturnsOk` | Alle projecten ophalen |
| `GetBlogposts_ReturnsOk` | Alle blogposts ophalen |
| `CreateProject_WithoutLogin_ReturnsUnauthorized` | Een project aanmaken zonder in te loggen |
| `Gast_CanReadProjects_ButCannotCreateProject` | Gast mag lezen, maar niet schrijven; registratie en login worden ook getest |
| `Editor_CanCreateUpdateAndDeleteProject` | Editor kan projecten aanmaken, ophalen, aanpassen en verwijderen |
| `Editor_CanCreateUpdateAndDeleteBlogpost` | Editor kan blogposts aanmaken, ophalen, aanpassen en verwijderen |
| `GetProject_WithUnknownId_ReturnsNotFound` | Project ophalen met een onbekend ID |
| `GetBlogpost_WithUnknownId_ReturnsNotFound` | Blogpost ophalen met een onbekend ID |
| `CreateProject_WithInvalidJson_ReturnsBadRequest` | Ongeldige JSON bij het aanmaken van een project |
| `Admin_CanCreateProject` | Admin kan een project aanmaken |
| `UpdateAndDelete_WithUnknownIds_ReturnNotFound` | Projecten en blogposts aanpassen en verwijderen met onbekende ID's |

De tests controleren niet alleen HTTP-statuscodes, maar ook of aangemaakte gegevens worden opgeslagen, gewijzigde gegevens worden aangepast en verwijderde gegevens niet meer opvraagbaar zijn.

## Testresultaten

De integratietests worden uitgevoerd met:

```bash
dotnet test
```

De laatste uitgevoerde testresultaten waren:

**11 tests geslaagd, 0 mislukt.**