package ut.ee.cs.fm_demolist.ui

import ut.ee.cs.fm_demolist.ContactAdapter
import ut.ee.cs.fm_demolist.Contact
import ut.ee.cs.fm_demolist.R
import ut.ee.cs.fm_demolist.Write
import ut.ee.cs.fm_demolist.databinding.ContactDataBinding

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import ut.ee.cs.fm_demolist.databinding.ContactDataBinding

class ContactAdapter(
    private val context: Context,
    private val isFavourite: (Contact) -> Boolean,
    private val onFavouriteClick: (Contact) -> Unit,
    private val onDetailsClick: (Contact) -> Unit
) : ListAdapter<Contact, ContactAdapter.ContactViewHolder>(ContactDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ContactViewHolder {
        val binding = ContactDataBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return ContactViewHolder(binding)
    }

    fun refreshFavouriteStates() {
        notifyItemRangeChanged(0, itemCount)
    }

    override fun onBindViewHolder(holder: ContactViewHolder, position: Int) {
        holder.bind(getItem(position))
    }

    inner class ContactViewHolder(
        private val binding: ContactDataBinding
    ) : RecyclerView.ViewHolder(binding.root) {

        fun bind(contact: Contact) {
            binding.contactName.text = contact.name.ifBlank {
                context.getString(R.string.unnamed_contact)
            }
            binding.contactPhoneNumber.text = contact.phoneNumber.ifBlank {
                context.getString(R.string.no_phone_number)
            }
            binding.contactEmail.text = contact.email.ifBlank {
                context.getString(R.string.no_email_address)
            }
            if (contact.photo != null) {
                binding.contactPhoto.setImageBitmap(contact.photo)
            } else {
                binding.contactPhoto.setImageResource(android.R.drawable.ic_menu_myplaces)
            }

            val favourite = isFavourite(contact)
            binding.favouriteButton.text = context.getString(
                if (favourite) R.string.remove_favourite else R.string.add_favourite
            )
            binding.favouriteButton.setOnClickListener { onFavouriteClick(contact) }
            binding.detailsButton.setOnClickListener { onDetailsClick(contact) }

            val phone = contact.phoneNumber.lineSequence()
                .map(String::trim)
                .firstOrNull(String::isNotEmpty)
            binding.callButton.isEnabled = phone != null
            binding.callButton.alpha = if (phone == null) 0.5f else 1f
            binding.callButton.setOnClickListener {
                phone?.let {
                    context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:$it")))
                }
            }

            val hasEmail = contact.email.isNotBlank()
            binding.myButton.isEnabled = hasEmail
            binding.myButton.alpha = if (hasEmail) 1f else 0.5f
            binding.myButton.setOnClickListener {
                if (hasEmail) {
                    context.startActivity(Intent(context, Write::class.java).putExtra("key", contact.email))
                }
            }
        }
    }

    private class ContactDiffCallback : DiffUtil.ItemCallback<Contact>() {
        override fun areItemsTheSame(oldItem: Contact, newItem: Contact): Boolean =
            if (oldItem.id.isNotBlank() && newItem.id.isNotBlank()) oldItem.id == newItem.id
            else oldItem == newItem

        override fun areContentsTheSame(oldItem: Contact, newItem: Contact): Boolean =
            oldItem == newItem
    }
}
