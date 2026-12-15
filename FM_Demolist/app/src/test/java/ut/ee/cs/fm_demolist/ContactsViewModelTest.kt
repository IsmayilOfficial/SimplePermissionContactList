package ut.ee.cs.fm_demolist

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import ut.ee.cs.fm_demolist.data.ContactsRepository
import ut.ee.cs.fm_demolist.data.FavouritesRepository
import ut.ee.cs.fm_demolist.domain.Contact
import ut.ee.cs.fm_demolist.ui.ContactsMessage
import ut.ee.cs.fm_demolist.ui.ContactsViewModel

@OptIn(ExperimentalCoroutinesApi::class)
class ContactsViewModelTest {
    private val dispatcher = StandardTestDispatcher()

    @Before
    fun setUp() {
        Dispatchers.setMain(dispatcher)
    }

    @After
    fun tearDown() {
        Dispatchers.resetMain()
    }

    private val sampleContacts = listOf(
        Contact("Alice", "111", "alice@example.com", null, "1"),
        Contact("Bob", "222", "bob@example.com", null, "2")
    )

    @Test
    fun loadContactsPublishesRepositoryResults() = runTest {
        val viewModel = createViewModel(sampleContacts)
        viewModel.loadContacts()
        advanceUntilIdle()

        assertEquals(sampleContacts, viewModel.uiState.value.contacts)
        assertEquals(sampleContacts, viewModel.uiState.value.visibleContacts)
        assertEquals(ContactsMessage.NONE, viewModel.uiState.value.message)
        assertFalse(viewModel.uiState.value.isLoading)
    }

    @Test
    fun queryFiltersContactsByNamePhoneAndEmail() = runTest {
        val viewModel = createViewModel(sampleContacts)
        viewModel.loadContacts()
        advanceUntilIdle()

        viewModel.setQuery("BOB")
        assertEquals(listOf(sampleContacts[1]), viewModel.uiState.value.visibleContacts)
        assertEquals(ContactsMessage.NONE, viewModel.uiState.value.message)
    }

    @Test
    fun favouriteTogglePersistsAndFavouriteFilterUsesSavedIds() = runTest {
        val favourites = FakeFavouritesRepository()
        val viewModel = createViewModel(sampleContacts, favourites)
        viewModel.loadContacts()
        advanceUntilIdle()

        viewModel.toggleFavourite(sampleContacts[1])
        viewModel.toggleFavouritesFilter()

        assertEquals(setOf("2"), favourites.savedIds)
        assertEquals(listOf(sampleContacts[1]), viewModel.uiState.value.visibleContacts)

        viewModel.toggleFavourite(sampleContacts[1])
        assertTrue(viewModel.uiState.value.visibleContacts.isEmpty())
        assertEquals(ContactsMessage.NO_FAVOURITES, viewModel.uiState.value.message)
    }

    @Test
    fun permissionDenialShowsPermissionMessage() = runTest {
        val viewModel = createViewModel(sampleContacts)
        viewModel.onPermissionDenied()

        assertEquals(ContactsMessage.PERMISSION_REQUIRED, viewModel.uiState.value.message)
        assertTrue(viewModel.uiState.value.visibleContacts.isEmpty())
    }

    @Test
    fun repositoryFailureShowsLoadError() = runTest {
        val viewModel = createViewModel(emptyList(), shouldFail = true)
        viewModel.loadContacts()
        advanceUntilIdle()

        assertEquals(ContactsMessage.LOAD_FAILED, viewModel.uiState.value.message)
        assertFalse(viewModel.uiState.value.isLoading)
    }

    private fun createViewModel(
        contacts: List<Contact>,
        favourites: FakeFavouritesRepository = FakeFavouritesRepository(),
        shouldFail: Boolean = false
    ) = ContactsViewModel(
        object : ContactsRepository {
            override suspend fun getContacts(): List<Contact> {
                if (shouldFail) error("Simulated contacts provider failure")
                return contacts
            }
        },
        favourites
    )

    private class FakeFavouritesRepository : FavouritesRepository {
        var savedIds: Set<String> = emptySet()
            private set

        override fun getFavouriteIds(): Set<String> = savedIds

        override fun saveFavouriteIds(ids: Set<String>) {
            savedIds = ids.toSet()
        }
    }
}
