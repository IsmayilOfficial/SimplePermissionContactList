package ut.ee.cs.fm_demolist.ui

import ut.ee.cs.fm_demolist.data.AndroidContactsRepository
import ut.ee.cs.fm_demolist.data.SharedPreferencesFavouritesRepository

import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider

class ContactsViewModelFactory(context: Context) : ViewModelProvider.Factory {
    private val appContext = context.applicationContext

    @Suppress("UNCHECKED_CAST")
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        if (!modelClass.isAssignableFrom(ContactsViewModel::class.java)) {
            throw IllegalArgumentException("Unknown ViewModel class: ${modelClass.name}")
        }
        return ContactsViewModel(
            AndroidContactsRepository(appContext),
            SharedPreferencesFavouritesRepository(appContext)
        ) as T
    }
}
