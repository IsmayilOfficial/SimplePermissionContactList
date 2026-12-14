package ut.ee.cs.fm_demolist

import android.Manifest
import android.content.pm.PackageManager
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Bundle
import android.provider.ContactsContract
import android.widget.SearchView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.LinearLayoutManager
import ut.ee.cs.fm_demolist.databinding.ActivityMainBinding

class MainActivity : AppCompatActivity() {
    private lateinit var binding: ActivityMainBinding
    private lateinit var adapter: ContactAdapter
    private val contacts = mutableListOf<Contact>()

    companion object {
        private const val REQUEST_READ_CONTACTS = 100
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        adapter = ContactAdapter(this)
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

        if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_CONTACTS) ==
            PackageManager.PERMISSION_GRANTED
        ) {
            loadContacts()
        } else {
            ActivityCompat.requestPermissions(
                this, arrayOf(Manifest.permission.READ_CONTACTS), REQUEST_READ_CONTACTS
            )
        }
    }

    private fun loadContacts() {
        contacts.clear()
        contacts.addAll(readContacts())
        filterContacts(binding.searchView.query?.toString().orEmpty())
    }

    private fun filterContacts(query: String) {
        val q = query.trim()
        val filtered = if (q.isEmpty()) contacts.toList() else contacts.filter {
            it.name.contains(q, true) ||
                it.phoneNumber.contains(q, true) ||
                it.email.contains(q, true)
        }
        adapter.submitList(filtered)
    }

    private fun readContacts(): List<Contact> {
        val result = mutableListOf<Contact>()
        val cursor = contentResolver.query(
            ContactsContract.Contacts.CONTENT_URI,
            arrayOf(ContactsContract.Contacts._ID, ContactsContract.Contacts.DISPLAY_NAME),
            null, null,
            "${ContactsContract.Contacts.DISPLAY_NAME} COLLATE LOCALIZED ASC"
        ) ?: return result

        cursor.use { c ->
            val idColumn = c.getColumnIndexOrThrow(ContactsContract.Contacts._ID)
            val nameColumn = c.getColumnIndexOrThrow(ContactsContract.Contacts.DISPLAY_NAME)
            while (c.moveToNext()) {
                val id = c.getString(idColumn)
                val name = c.getString(nameColumn).orEmpty()
                val phone = queryValues(
                    ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
                    ContactsContract.CommonDataKinds.Phone.NUMBER,
                    ContactsContract.CommonDataKinds.Phone.CONTACT_ID, id
                )
                val email = queryValues(
                    ContactsContract.CommonDataKinds.Email.CONTENT_URI,
                    ContactsContract.CommonDataKinds.Email.ADDRESS,
                    ContactsContract.CommonDataKinds.Email.CONTACT_ID, id
                )
                val photoUri = Uri.withAppendedPath(ContactsContract.Contacts.CONTENT_URI, id)
                val photo = ContactsContract.Contacts.openContactPhotoInputStream(
                    contentResolver, photoUri
                )?.use { stream ->
                    val bytes = stream.readBytes()
                    BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
                }
                result.add(Contact(name, phone, email, photo))
            }
        }
        return result
    }

    private fun queryValues(uri: Uri, valueColumn: String, idColumn: String, id: String): String {
        val values = mutableListOf<String>()
        val cursor = contentResolver.query(uri, arrayOf(valueColumn), "$idColumn = ?", arrayOf(id), null)
            ?: return ""
        cursor.use {
            val index = it.getColumnIndexOrThrow(valueColumn)
            while (it.moveToNext()) {
                it.getString(index)?.takeIf(String::isNotBlank)?.let(values::add)
            }
        }
        return values.distinct().joinToString("\n")
    }

    override fun onRequestPermissionsResult(
        requestCode: Int, permissions: Array<out String>, grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == REQUEST_READ_CONTACTS) {
            if (grantResults.firstOrNull() == PackageManager.PERMISSION_GRANTED) {
                loadContacts()
            } else {
                Toast.makeText(this, "Contacts permission is required to display contacts.", Toast.LENGTH_LONG).show()
            }
        }
    }
}
