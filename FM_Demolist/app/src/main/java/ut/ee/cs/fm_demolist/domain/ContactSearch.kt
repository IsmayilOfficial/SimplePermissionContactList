package ut.ee.cs.fm_demolist.domain

object ContactSearch {
    fun filter(contacts: List<Contact>, query: String): List<Contact> {
        val normalizedQuery = query.trim()
        if (normalizedQuery.isEmpty()) return contacts

        return contacts.filter { contact ->
            contact.name.contains(normalizedQuery, ignoreCase = true) ||
                contact.phoneNumber.contains(normalizedQuery, ignoreCase = true) ||
                contact.email.contains(normalizedQuery, ignoreCase = true)
        }
    }
}
