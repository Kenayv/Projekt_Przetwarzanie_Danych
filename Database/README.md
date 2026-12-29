## Schemat bazy danych

![Schemat bazy danych](db_schema.png)

```
[Users]
	Id PK
	Email UNIQUE
	PasswordHash
	FirstName
	LastName
	PhoneNumber NULLABLE

[Listings]
	Id PK
	UserId FK(Users.Id)
	CategoryId FK(Categories.Id)
	Title
	Description
	Type CON("Lost" || "FOUND)
	Status CON("Active", "Resolved", "Closed")
	Latitude
	Longitude
	EventDate
	ExpiresAt
	CreatedAt
	EventCity NULLABLE
	Voivodeship NULLABLE
	ImportKey NULLABLE, UNIQUE(UserId, ImportKey)
	

[Categories]
	Id PK
	Name UNIQUE
	Slug UNIQUE
	IconName NULLABLE
	Description NULLABLE

[Messages]
	Id PK
	SenderId FK(Users.Id)
	ReceiverId FK(Users.Id)
	ListingId FK(Listings.Id)
	Content
	SentAt
	ReadAt NULLABLE
	HiddenBySender
	HiddenByReceiver

[ArchivedChats]
	Id PK
	UserId FK(Users.Id)
	ImportKey UNIQUE(UserId, ImportKey)
	Title
	MessagesJson

[UserSettings]
	UserId PK, FK(Users.Id)
 -MOŻE-	theme CON(1,2,3) -- czy cos w tym stylu
 -MOŻE- Language DEFAULT("PL")
```
