package ut.ee.cs.fm_demolist

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import ut.ee.cs.fm_demolist.databinding.ActivityWriteBinding

class Write : AppCompatActivity() {
    private lateinit var binding: ActivityWriteBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityWriteBinding.inflate(layoutInflater)
        setContentView(binding.root)
        binding.recipientEt.setText(intent.getStringExtra("key").orEmpty())

        binding.sendEmailBtn.setOnClickListener {
            sendEmail(
                binding.recipientEt.text.toString().trim(),
                binding.subjectEt.text.toString().trim(),
                binding.messageEt.text.toString().trim()
            )
        }
    }

    private fun sendEmail(recipient: String, subject: String, message: String) {
        val emailIntent = Intent(Intent.ACTION_SENDTO).apply {
            data = Uri.parse("mailto:")
            putExtra(Intent.EXTRA_EMAIL, recipient.split(',', ';').map(String::trim).filter(String::isNotEmpty).toTypedArray())
            putExtra(Intent.EXTRA_SUBJECT, subject)
            putExtra(Intent.EXTRA_TEXT, message)
        }
        try {
            startActivity(Intent.createChooser(emailIntent, "Choose Email Client"))
        } catch (exception: Exception) {
            Toast.makeText(this, exception.message ?: "No email application found.", Toast.LENGTH_LONG).show()
        }
    }
}
