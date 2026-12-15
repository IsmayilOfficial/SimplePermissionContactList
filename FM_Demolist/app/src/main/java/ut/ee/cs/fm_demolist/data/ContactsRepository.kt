package ut.ee.cs.fm_demolist.data

import ut.ee.cs.fm_demolist.R
import ut.ee.cs.fm_demolist.domain.Contact

import android.content.Context
import android.graphics.BitmapFactory
import android.net.Uri
import android.provider.ContactsContract
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

interface ContactsRepository {
    suspend fun getContacts(): List<Contact>
}

class AndroidContactsRepository(context: Context) : ContactsRepository {
    private val appContext = context.applicationContext

    override suspend fun getContacts(): List<Contact> = withContext(Dispatchers.IO) {
        val resolver = appContext.contentResolver
        val contactRows = mutableListOf<Pair<String, String>>()
        val cursor = resolver.query(
            ContactsContract.Contacts.CONTENT_URI,
            arrayOf(ContactsContract.Contacts._ID, ContactsContract.Contacts.DISPLAY_NAME),
            null,
            null,
            "${ContactsContract.Contacts.DISPLAY_NAME} COLLATE LOCALIZED ASC"
        ) ?: return@withContext emptyList()

        cursor.use {
            val idColumn = it.getColumnIndexOrThrow(ContactsContract.Contacts._ID)
            val nameColumn = it.getColumnIndexOrThrow(ContactsContract.Contacts.DISPLAY_NAME)
            while (it.moveToNext()) {
                val id = it.getString(idColumn) ?: continue
                val name = it.getString(nameColumn).orEmpty().ifBlank {
                    appContext.getString(R.string.unnamed_contact)
                }
                contactRows += id to name
            }
        }
        if (contactRows.isEmpty()) return@withContext emptyList()

        val phones = queryContactData(
            ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
            ContactsContract.CommonDataKinds.Phone.CONTACT_ID,
            ContactsContract.CommonDataKinds.Phone.NUMBER
        )
        val emails = queryContactData(
            ContactsContract.CommonDataKinds.Email.CONTENT_URI,
            ContactsContract.CommonDataKinds.Email.CONTACT_ID,
            ContactsContract.CommonDataKinds.Email.ADDRESS
        )

        contactRows.map { (id, name) ->
            val photoUri = Uri.withAppendedPath(ContactsContract.Contacts.CONTENT_URI, id)
            val photo = ContactsContract.Contacts.openContactPhotoInputStream(resolver, photoUri)
                ?.use { stream -> BitmapFactory.decodeStream(stream) }
            Contact(
                id = id,
                name = name,
                phoneNumber = phones[id].orEmpty().joinToString("\n"),
                email = emails[id].orEmpty().joinToString("\n"),
                photo = photo
            )
        }
    }

    private fun queryContactData(
        uri: Uri,
        contactIdColumn: String,
        valueColumn: String
    ): Map<String, List<String>> {
        val values = linkedMapOf<String, LinkedHashSet<String>>()
        val cursor = appContext.contentResolver.query(
            uri, arrayOf(contactIdColumn, valueColumn), null, null, null
        ) ?: return emptyMap()

        cursor.use {
            val idIndex = it.getColumnIndexOrThrow(contactIdColumn)
            val valueIndex = it.getColumnIndexOrThrow(valueColumn)
            while (it.moveToNext()) {
                val id = it.getString(idIndex) ?: continue
                val value = it.getString(valueIndex)?.trim().orEmpty()
                if (value.isNotEmpty()) values.getOrPut(id) { linkedSetOf() }.add(value)
            }
        }
        return values.mapValues { it.value.toList() }
    }
}
