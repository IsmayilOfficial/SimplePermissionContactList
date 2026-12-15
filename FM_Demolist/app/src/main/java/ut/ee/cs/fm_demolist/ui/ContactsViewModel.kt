package ut.ee.cs.fm_demolist.ui

import ut.ee.cs.fm_demolist.data.ContactsRepository
import ut.ee.cs.fm_demolist.data.FavouritesRepository
import ut.ee.cs.fm_demolist.domain.Contact
import ut.ee.cs.fm_demolist.domain.ContactSearch

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

enum class ContactsMessage {
    NONE,
    LOADING,
    EMPTY,
    NO_RESULTS,
    NO_FAVOURITES,
    PERMISSION_REQUIRED,
    LOAD_FAILED
}

data class ContactsUiState(
    val contacts: List<Contact> = emptyList(),
    val visibleContacts: List<Contact> = emptyList(),
    val favouriteIds: Set<String> = emptySet(),
    val query: String = "",
    val showFavouritesOnly: Boolean = false,
    val isLoading: Boolean = false,
    val message: ContactsMessage = ContactsMessage.NONE
)

class ContactsViewModel(
    private val contactsRepository: ContactsRepository,
    private val favouritesRepository: FavouritesRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(
        ContactsUiState(favouriteIds = favouritesRepository.getFavouriteIds())
    )
    val uiState: StateFlow<ContactsUiState> = _uiState.asStateFlow()

    fun loadContacts() {
        if (_uiState.value.isLoading) return
        _uiState.update { it.copy(isLoading = true, message = ContactsMessage.LOADING) }

        viewModelScope.launch {
            try {
                val contacts = contactsRepository.getContacts()
                _uiState.update {
                    it.copy(
                        contacts = contacts,
                        isLoading = false,
                        message = ContactsMessage.NONE
                    ).withFilteredContacts()
                }
            } catch (exception: CancellationException) {
                throw exception
            } catch (exception: Exception) {
                _uiState.update {
                    it.copy(
                        contacts = emptyList(),
                        visibleContacts = emptyList(),
                        isLoading = false,
                        message = ContactsMessage.LOAD_FAILED
                    )
                }
            }
        }
    }

    fun onPermissionDenied() {
        _uiState.update {
            it.copy(
                contacts = emptyList(),
                visibleContacts = emptyList(),
                isLoading = false,
                message = ContactsMessage.PERMISSION_REQUIRED
            )
        }
    }

    fun setQuery(query: String) {
        _uiState.update { it.copy(query = query).withFilteredContacts() }
    }

    fun toggleFavouritesFilter() {
        _uiState.update {
            it.copy(showFavouritesOnly = !it.showFavouritesOnly).withFilteredContacts()
        }
    }

    fun toggleFavourite(contact: Contact) {
        val updatedIds = _uiState.value.favouriteIds.toMutableSet().apply {
            if (!add(contact.id)) remove(contact.id)
        }.toSet()
        favouritesRepository.saveFavouriteIds(updatedIds)
        _uiState.update {
            it.copy(favouriteIds = updatedIds).withFilteredContacts()
        }
    }

    private fun ContactsUiState.withFilteredContacts(): ContactsUiState {
        if (isLoading) return copy(visibleContacts = emptyList(), message = ContactsMessage.LOADING)

        val searched = ContactSearch.filter(contacts, query)
        val filtered = if (showFavouritesOnly) {
            searched.filter { it.id in favouriteIds }
        } else {
            searched
        }

        val nextMessage = when {
            filtered.isNotEmpty() -> ContactsMessage.NONE
            contacts.isEmpty() -> ContactsMessage.EMPTY
            showFavouritesOnly && query.isBlank() -> ContactsMessage.NO_FAVOURITES
            else -> ContactsMessage.NO_RESULTS
        }
        return copy(visibleContacts = filtered, message = nextMessage)
    }
}
