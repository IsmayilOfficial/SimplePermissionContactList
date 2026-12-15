package ut.ee.cs.fm_demolist.data

import android.content.Context

interface FavouritesRepository {
    fun getFavouriteIds(): Set<String>
    fun saveFavouriteIds(ids: Set<String>)
}

class SharedPreferencesFavouritesRepository(context: Context) : FavouritesRepository {
    private val preferences = context.applicationContext.getSharedPreferences(
        PREFERENCES_NAME,
        Context.MODE_PRIVATE
    )

    override fun getFavouriteIds(): Set<String> =
        preferences.getStringSet(KEY_FAVOURITES, emptySet()).orEmpty().toSet()

    override fun saveFavouriteIds(ids: Set<String>) {
        preferences.edit().putStringSet(KEY_FAVOURITES, ids.toSet()).apply()
    }

    private companion object {
        const val PREFERENCES_NAME = "people_preferences"
        const val KEY_FAVOURITES = "favourite_contact_ids"
    }
}
