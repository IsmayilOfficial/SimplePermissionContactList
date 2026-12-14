package ut.ee.cs.fm_demolist

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import ut.ee.cs.fm_demolist.databinding.ContactDataBinding

class ContactAdapter(private val context: Context) :
    ListAdapter<Contact, ContactAdapter.ContactViewHolder>(ContactDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ContactViewHolder {
        val binding = ContactDataBinding.inflate(
            LayoutInflater.from(parent.context), parent, false
        )
        return ContactViewHolder(binding)
    }

    override fun onBindViewHolder(holder: ContactViewHolder, position: Int) {
        holder.bind(getItem(position))
    }

    inner class ContactViewHolder(
        private val binding: ContactDataBinding
    ) : RecyclerView.ViewHolder(binding.root) {

        fun bind(contact: Contact) {
            binding.contactName.text = contact.name.ifBlank { "Unknown contact" }
            binding.contactPhoneNumber.text = contact.phoneNumber.ifBlank { "No phone number" }
            binding.contactEmail.text = contact.email.ifBlank { "No email address" }

            if (contact.photo != null) {
                binding.contactPhoto.setImageBitmap(contact.photo)
            } else {
                binding.contactPhoto.setImageResource(android.R.drawable.ic_menu_myplaces)
            }

            binding.root.findViewById<Button>(ut.ee.cs.fm_demolist.R.id.CALL)
                .setOnClickListener {
                    val phone = contact.phoneNumber.lineSequence()
                        .firstOrNull().orEmpty().trim()
                    if (phone.isNotEmpty()) {
                        context.startActivity(
                            Intent(Intent.ACTION_DIAL, Uri.parse("tel:$phone"))
                        )
                    }
                }

            binding.myButton.setOnClickListener {
                if (contact.email.isNotBlank()) {
                    context.startActivity(
                        Intent(context, Write::class.java).putExtra("key", contact.email)
                    )
                }
            }
        }
    }

    private class ContactDiffCallback : DiffUtil.ItemCallback<Contact>() {
        override fun areItemsTheSame(oldItem: Contact, newItem: Contact): Boolean =
            oldItem.name == newItem.name &&
                oldItem.phoneNumber == newItem.phoneNumber &&
                oldItem.email == newItem.email

        override fun areContentsTheSame(oldItem: Contact, newItem: Contact): Boolean =
            oldItem == newItem
    }
}
