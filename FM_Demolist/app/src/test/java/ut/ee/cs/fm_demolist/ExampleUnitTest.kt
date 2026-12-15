package ut.ee.cs.fm_demolist

import ut.ee.cs.fm_demolist.domain.Contact
import ut.ee.cs.fm_demolist.domain.ContactSearch

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class ContactSearchTest {

    private val contacts = listOf(
        Contact("Alice Johnson", "+1 555 0100", "alice@example.com", null, "1"),
        Contact("Bob Smith", "+1 555 0200", "bob@example.com", null, "2"),
        Contact("Alicia Brown", "+44 20 1234", "alicia@example.com", null, "3")
    )

    @Test
    fun emptyQueryReturnsAllContactsInOriginalOrder() {
        assertEquals(contacts, ContactSearch.filter(contacts, "  "))
    }

    @Test
    fun queryMatchesNamesWithoutCaseSensitivity() {
        assertEquals(
            listOf(contacts[0], contacts[2]),
            ContactSearch.filter(contacts, "ALI")
        )
    }

    @Test
    fun queryMatchesPhoneNumbers() {
        assertEquals(listOf(contacts[1]), ContactSearch.filter(contacts, "0200"))
    }

    @Test
    fun queryMatchesEmailAddresses() {
        assertEquals(listOf(contacts[2]), ContactSearch.filter(contacts, "ALICIA@EXAMPLE"))
    }

    @Test
    fun unmatchedQueryReturnsEmptyList() {
        assertTrue(ContactSearch.filter(contacts, "not-found").isEmpty())
    }
}
