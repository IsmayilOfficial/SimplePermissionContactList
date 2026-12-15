package ut.ee.cs.fm_demolist

import android.Manifest
import android.content.pm.PackageManager
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Bundle
import android.provider.ContactsContract
import android.view.View
import android.widget.SearchView
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import ut.ee.cs.fm_demolist.databinding.ActivityMainBinding

class MainActivity : AppCompatActivity() {
    private lateinit var binding: ActivityMainBinding
    private lateinit var adapter: ContactAdapter
    private val contacts = mutableListOf<Contact>()
    private val favourites = linkedSetOf<String>()
    private var showFavouritesOnly = false
    private var isLoading = false

    companion object {
        private const val REQUEST_READ_CONTACTS = 100
        private const val PREFS_NAME = "people_preferences"
        private const val KEY_FAVOURITES = "favourite_contact_ids"
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        favourites.addAll(
            getSharedPreferences(PREFS_NAME, MODE_PRIVATE)
                .getStringSet(KEY_FAVOURITES, emptySet()).orEmpty()
        )

        adapter = ContactAdapter(
            context = this,
            isFavourite = { it.id in favourites },
            onFavouriteClick = ::toggleFavourite,
            onDetailsClick = ::showContactDetails
        )
        binding.contactList.layoutManager = LinearLayoutManager(this)
        binding.contactList.adapter = adapter
        binding.contactList.setHasFixedSize(true)

        binding.searchView.setOnQueryTextListener(object : SearchView.OnQueryTextListener {
            override fun onQueryTextSubmit(query: String?): Boolean = false
            override fun onQueryTextChange(newText: String?): Boolean {
                filterContacts(newText.orEmpty())
                return true
            }
        })

        binding.favouritesFilter.setOnClickListener {
            showFavouritesOnly = !showFavouritesOnly
            binding.favouritesFilter.text = getString(
                if (showFavouritesOnly) R.string.show_all_contacts
                else R.string.show_favourites
            )
            filterContacts(binding.searchView.query?.toString().orEmpty())
        }

        if (hasContactsPermission()) {
            loadContacts()
        } else {
            ActivityCompat.requestPermissions(
                this,
                arrayOf(Manifest.permission.READ_CONTACTS),
                REQUEST_READ_CONTACTS
            )
        }
    }

    private fun toggleFavourite(contact: Contact) {
        if (!favourites.add(contact.id)) favourites.remove(contact.id)
        getSharedPreferences(PREFS_NAME, MODE_PRIVATE).edit()
            .putStringSet(KEY_FAVOURITES, favourites.toSet())
            .apply()
        adapter.notifyDataSetChanged()
        filterContacts(binding.searchView.query?.toString().orEmpty())
    }

    private fun showContactDetails(contact: Contact) {
        val details = buildString {
            appendLine(contact.name)
            appendLine()
            append(getString(R.string.phone_label))
            appendLine(contact.phoneNumber.ifBlank { getString(R.string.no_phone_number) })
            appendLine()
            append(getString(R.string.email_label))
            appendLine(contact.email.ifBlank { getString(R.string.no_email_address) })
        }
        AlertDialog.Builder(this)
            .setTitle(R.string.contact_details)
            .setMessage(details)
            .setPositiveButton(android.R.string.ok, null)
            .show()
    }

    private fun hasContactsPermission(): Boolean =
        ContextCompat.checkSelfPermission(this, Manifest.permission.READ_CONTACTS) ==
            PackageManager.PERMISSION_GRANTED

    private fun loadContacts() {
        if (!hasContactsPermission()) {
            showEmptyState(getString(R.string.contacts_permission_required))
            return
        }

        isLoading = true
        showEmptyState(getString(R.string.loading_contacts))
        lifecycleScope.launch {
            try {
                val loadedContacts = withContext(Dispatchers.IO) { readContacts() }
                contacts.clear()
                contacts.addAll(loadedContacts)
                isLoading = false
                filterContacts(binding.searchView.query?.toString().orEmpty())
            } catch (exception: CancellationException) {
                throw exception
            } catch (exception: Exception) {
                contacts.clear()
                adapter.submitList(emptyList())
                showEmptyState(getString(R.string.contacts_load_failed))
            } finally {
                isLoading = false
            }
        }
    }

    private fun filterContacts(query: String) {
        if (isLoading) {
            showEmptyState(getString(R.string.loading_contacts))
            return
        }

        val searched = ContactSearch.filter(contacts, query.trim())
        val filtered = if (showFavouritesOnly) searched.filter { it.id in favourites } else searched
        adapter.submitList(filtered)
        if (filtered.isEmpty()) {
            val message = when {
                contacts.isEmpty() -> getString(R.string.no_contacts)
                showFavouritesOnly && query.isBlank() -> getString(R.string.no_favourites)
                else -> getString(R.string.no_search_results)
            }
            showEmptyState(message)
        } else {
            showEmptyState(null)
        }
    }

    private fun showEmptyState(message: String?) {
        binding.emptyState.text = message.orEmpty()
        binding.emptyState.visibility = if (message == null) View.GONE else View.VISIBLE
    }

    /** Read phone numbers and emails in bulk rather than querying per contact. */
    private fun readContacts(): List<Contact> {
        val contactRows = mutableListOf<Pair<String, String>>()
        val contactsCursor = contentResolver.query(
            ContactsContract.Contacts.CONTENT_URI,
            arrayOf(ContactsContract.Contacts._ID, ContactsContract.Contacts.DISPLAY_NAME),
            null, null,
            "${ContactsContract.Contacts.DISPLAY_NAME} COLLATE LOCALIZED ASC"
        ) ?: return emptyList()

        contactsCursor.use { cursor ->
            val idColumn = cursor.getColumnIndexOrThrow(ContactsContract.Contacts._ID)
            val nameColumn = cursor.getColumnIndexOrThrow(ContactsContract.Contacts.DISPLAY_NAME)
            while (cursor.moveToNext()) {
                val id = cursor.getString(idColumn) ?: continue
                val name = cursor.getString(nameColumn).orEmpty().ifBlank {
                    getString(R.string.unnamed_contact)
                }
                contactRows += id to name
            }
        }
        if (contactRows.isEmpty()) return emptyList()

        val phoneNumbers = queryContactData(
            ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
            ContactsContract.CommonDataKinds.Phone.CONTACT_ID,
            ContactsContract.CommonDataKinds.Phone.NUMBER
        )
        val emailAddresses = queryContactData(
            ContactsContract.CommonDataKinds.Email.CONTENT_URI,
            ContactsContract.CommonDataKinds.Email.CONTACT_ID,
            ContactsContract.CommonDataKinds.Email.ADDRESS
        )

        return contactRows.map { (id, name) ->
            val photoUri = Uri.withAppendedPath(ContactsContract.Contacts.CONTENT_URI, id)
            val photo = ContactsContract.Contacts.openContactPhotoInputStream(
                contentResolver, photoUri
            )?.use { stream -> BitmapFactory.decodeStream(stream) }
            Contact(
                id = id,
                name = name,
                phoneNumber = phoneNumbers[id].orEmpty().joinToString("\n"),
                email = emailAddresses[id].orEmpty().joinToString("\n"),
                photo = photo
            )
        }
    }

    private fun queryContactData(
        uri: Uri,
        contactIdColumn: String,
        valueColumn: String
    ): Map<String, List<String>> {
        val valuesByContact = linkedMapOf<String, LinkedHashSet<String>>()
        val cursor = contentResolver.query(uri, arrayOf(contactIdColumn, valueColumn), null, null, null)
            ?: return emptyMap()
        cursor.use {
            val idIndex = it.getColumnIndexOrThrow(contactIdColumn)
            val valueIndex = it.getColumnIndexOrThrow(valueColumn)
            while (it.moveToNext()) {
                val contactId = it.getString(idIndex) ?: continue
                val value = it.getString(valueIndex)?.trim().orEmpty()
                if (value.isNotEmpty()) {
                    valuesByContact.getOrPut(contactId) { linkedSetOf() }.add(value)
                }
            }
        }
        return valuesByContact.mapValues { (_, values) -> values.toList() }
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode != REQUEST_READ_CONTACTS) return
        if (grantResults.firstOrNull() == PackageManager.PERMISSION_GRANTED) {
            loadContacts()
        } else {
            isLoading = false
            contacts.clear()
            adapter.submitList(emptyList())
            showEmptyState(getString(R.string.contacts_permission_required))
            Toast.makeText(this, R.string.contacts_permission_required, Toast.LENGTH_LONG).show()
        }
    }
}
