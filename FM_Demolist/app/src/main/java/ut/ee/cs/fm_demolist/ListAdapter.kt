package ut.ee.cs.fm_demolist

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.BaseAdapter
import android.widget.Button
import ut.ee.cs.fm_demolist.databinding.ContactDataBinding

class ListAdapter(private val context: Context, private val items: ArrayList<Contact>) : BaseAdapter() {
    fun replaceItems(newItems: ArrayList<Contact>) {
        items.clear()
        items.addAll(newItems)
        notifyDataSetChanged()
    }

    override fun getCount() = items.size
    override fun getItem(position: Int) = items[position]
    override fun getItemId(position: Int) = position.toLong()

    override fun getView(position: Int, convertView: View?, parent: ViewGroup): View {
        val binding = if (convertView == null) {
            ContactDataBinding.inflate(LayoutInflater.from(context), parent, false)
        } else {
            ContactDataBinding.bind(convertView)
        }
        val contact = getItem(position)
        binding.contactName.text = contact.name
        binding.contactPhoneNumber.text = contact.phoneNumber
        binding.contactEmail.text = contact.email
        binding.contactPhoto.setImageBitmap(contact.photo)

        binding.myButton.setOnClickListener {
            context.startActivity(Intent(context, Write::class.java).putExtra("key", contact.email))
        }
        binding.root.findViewById<Button>(R.id.CALL).setOnClickListener {
            val phone = contact.phoneNumber.lineSequence().firstOrNull().orEmpty().trim()
            if (phone.isNotEmpty()) context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:$phone")))
        }
        return binding.root
    }
}
