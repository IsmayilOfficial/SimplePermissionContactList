package ut.ee.cs.fm_demolist.ui

import ut.ee.cs.fm_demolist.ContactAdapter
import ut.ee.cs.fm_demolist.Contact
import ut.ee.cs.fm_demolist.R
import ut.ee.cs.fm_demolist.Write
import ut.ee.cs.fm_demolist.databinding.ActivityMainBinding
import ut.ee.cs.fm_demolist.ui.ContactsViewModel
import ut.ee.cs.fm_demolist.ui.ContactsViewModelFactory
import ut.ee.cs.fm_demolist.ui.ContactsUiState
import ut.ee.cs.fm_demolist.ui.ContactsMessage

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import android.view.View
import android.widget.SearchView
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.lifecycle.Lifecycle
import kotlinx.coroutines.launch
import ut.ee.cs.fm_demolist.databinding.ActivityMainBinding

class MainActivity : AppCompatActivity() {
    private lateinit var binding: ActivityMainBinding
    private lateinit var adapter: ContactAdapter
    private lateinit var viewModel: ContactsViewModel
    private var renderedFavouriteIds: Set<String> = emptySet()

    companion object {
        private const val REQUEST_READ_CONTACTS = 100
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        viewModel = ViewModelProvider(
            this,
            ContactsViewModelFactory(applicationContext)
        )[ContactsViewModel::class.java]

        adapter = ContactAdapter(
            context = this,
            isFavourite = { it.id in viewModel.uiState.value.favouriteIds },
            onFavouriteClick = viewModel::toggleFavourite,
            onDetailsClick = ::showContactDetails
        )
        binding.contactList.adapter = adapter
        binding.contactList.layoutManager = androidx.recyclerview.widget.LinearLayoutManager(this)
        binding.contactList.setHasFixedSize(true)

        binding.searchView.setOnQueryTextListener(object : SearchView.OnQueryTextListener {
            override fun onQueryTextSubmit(query: String?): Boolean = false

            override fun onQueryTextChange(newText: String?): Boolean {
                viewModel.setQuery(newText.orEmpty())
                return true
            }
        })

        binding.favouritesFilter.setOnClickListener {
            viewModel.toggleFavouritesFilter()
        }

        lifecycleScope.launch {
            repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.uiState.collect(::renderState)
            }
        }

        if (hasContactsPermission()) {
            viewModel.loadContacts()
        } else {
            ActivityCompat.requestPermissions(
                this,
                arrayOf(Manifest.permission.READ_CONTACTS),
                REQUEST_READ_CONTACTS
            )
        }
    }

    private fun renderState(state: ContactsUiState) {
        adapter.submitList(state.visibleContacts)
        if (renderedFavouriteIds != state.favouriteIds) {
            renderedFavouriteIds = state.favouriteIds
            adapter.refreshFavouriteStates()
        }
        binding.favouritesFilter.text = getString(
            if (state.showFavouritesOnly) R.string.show_all_contacts
            else R.string.show_favourites
        )

        val message = when (state.message) {
            ContactsMessage.NONE -> null
            ContactsMessage.LOADING -> getString(R.string.loading_contacts)
            ContactsMessage.EMPTY -> getString(R.string.no_contacts)
            ContactsMessage.NO_RESULTS -> getString(R.string.no_search_results)
            ContactsMessage.NO_FAVOURITES -> getString(R.string.no_favourites)
            ContactsMessage.PERMISSION_REQUIRED -> getString(R.string.contacts_permission_required)
            ContactsMessage.LOAD_FAILED -> getString(R.string.contacts_load_failed)
        }
        binding.emptyState.text = message.orEmpty()
        binding.emptyState.visibility = if (message == null) View.GONE else View.VISIBLE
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

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode != REQUEST_READ_CONTACTS) return

        if (grantResults.firstOrNull() == PackageManager.PERMISSION_GRANTED) {
            viewModel.loadContacts()
        } else {
            viewModel.onPermissionDenied()
        }
    }
}
