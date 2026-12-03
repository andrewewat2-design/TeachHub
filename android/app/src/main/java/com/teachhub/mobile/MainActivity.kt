package com.teachhub.mobile

import android.app.Activity
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.content.Intent
import android.net.Uri
import android.graphics.Color
import android.view.ViewGroup
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import android.graphics.Typeface
import android.view.inputmethod.InputMethodManager
import android.content.Context
import androidx.webkit.WebSettingsCompat
import androidx.webkit.WebViewFeature

class MainActivity : Activity() {
    private val prefs by lazy { getSharedPreferences("teachhub_settings", MODE_PRIVATE) }
    private lateinit var root: LinearLayout
    private var webView: WebView? = null
    private var addressInput: EditText? = null
    private var progress: ProgressBar? = null
    private var status: TextView? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        showHome()
    }

    private fun showHome() {
        webView?.destroy()
        webView = null
        root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(24), dp(36), dp(24), dp(24))
            setBackgroundColor(Color.rgb(246, 249, 252))
        }

        val brand = TextView(this).apply {
            text = "TeachHub"
            textSize = 30f
            setTextColor(Color.rgb(18, 59, 104))
            typeface = Typeface.DEFAULT_BOLD
        }
        root.addView(brand)

        val intro = TextView(this).apply {
            text = "Your learning space, wherever you study."
            textSize = 16f
            setTextColor(Color.rgb(75, 91, 108))
            setPadding(0, dp(8), 0, dp(28))
        }
        root.addView(intro)

        val heading = TextView(this).apply {
            text = "Connect to your institution"
            textSize = 19f
            typeface = Typeface.DEFAULT_BOLD
            setTextColor(Color.rgb(28, 43, 58))
        }
        root.addView(heading)

        val hint = TextView(this).apply {
            text = "Enter the TeachHub web address provided by your institution. It must begin with https://."
            textSize = 14f
            setTextColor(Color.rgb(75, 91, 108))
            setPadding(0, dp(8), 0, dp(14))
        }
        root.addView(hint)

        addressInput = EditText(this).apply {
            hint = "https://your-institution.example"
            textSize = 15f
            singleLine = true
            setText(prefs.getString(KEY_URL, ""))
            setPadding(dp(12), dp(12), dp(12), dp(12))
        }
        root.addView(addressInput, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, dp(54)
        ))

        val connect = Button(this).apply {
            text = "Connect to TeachHub"
            isAllCaps = false
            setOnClickListener { connect() }
        }
        val buttonParams = LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, dp(52)
        ).apply { topMargin = dp(16) }
        root.addView(connect, buttonParams)

        status = TextView(this).apply {
            text = "Your institution's address is saved only on this device."
            textSize = 13f
            setTextColor(Color.rgb(95, 108, 120))
            setPadding(0, dp(18), 0, 0)
        }
        root.addView(status)
        setContentView(root)
    }

    private fun connect() {
        val raw = addressInput?.text?.toString()?.trim().orEmpty()
        val uri = runCatching { Uri.parse(raw) }.getOrNull()
        if (uri == null || uri.scheme != "https" || uri.host.isNullOrBlank()) {
            Toast.makeText(this, "Please enter a valid HTTPS address.", Toast.LENGTH_LONG).show()
            return
        }
        prefs.edit().putString(KEY_URL, uri.toString().trimEnd('/')).apply()
        val imm = getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
        imm.hideSoftInputFromWindow(addressInput?.windowToken, 0)
        showWebApp(uri.toString())
    }

    private fun showWebApp(url: String) {
        root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.WHITE)
        }
        val bar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(12), dp(6), dp(12), dp(6))
        }
        val home = Button(this).apply {
            text = "Home"
            isAllCaps = false
            setOnClickListener { showHome() }
        }
        bar.addView(home)
        status = TextView(this).apply {
            text = "Connecting…"
            textSize = 13f
            setTextColor(Color.rgb(75, 91, 108))
            setPadding(dp(12), 0, 0, 0)
        }
        bar.addView(status, LinearLayout.LayoutParams(0, dp(44), 1f))
        root.addView(bar)

        progress = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
            max = 100
        }
        root.addView(progress, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, dp(3)
        ))

        val view = WebView(this)
        webView = view
        view.settings.javaScriptEnabled = true
        view.settings.domStorageEnabled = true
        view.settings.allowFileAccess = false
        view.settings.allowContentAccess = false
        view.settings.mixedContentMode = android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW
        view.settings.javaScriptCanOpenWindowsAutomatically = false
        view.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(v: WebView, request: WebResourceRequest): Boolean {
                val target = request.url
                if (target.scheme == "https" && target.host == Uri.parse(prefs.getString(KEY_URL, url)).host) {
                    return false
                }
                if (target.scheme == "https" || target.scheme == "mailto" || target.scheme == "tel") {
                    return runCatching {
                        startActivity(Intent(Intent.ACTION_VIEW, target))
                        true
                    }.getOrDefault(true)
                }
                return true
            }

            override fun onPageFinished(v: WebView, pageUrl: String) {
                status?.text = "Connected"
                progress?.visibility = View.GONE
            }

            override fun onReceivedError(v: WebView, request: WebResourceRequest, error: android.webkit.WebResourceError) {
                if (request.isForMainFrame) {
                    status?.text = "Connection problem"
                    Toast.makeText(this@MainActivity, "TeachHub could not be reached. Check your connection and try again.", Toast.LENGTH_LONG).show()
                }
            }
        }
        view.webChromeClient = WebChromeClient()
        view.setBackgroundColor(Color.WHITE)
        root.addView(view, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f
        ))
        setContentView(root)
        view.loadUrl(url)
    }

    override fun onBackPressed() {
        val current = webView
        if (current != null && current.canGoBack()) {
            current.goBack()
        } else if (current != null) {
            showHome()
        } else {
            super.onBackPressed()
        }
    }

    override fun onDestroy() {
        webView?.apply {
            stopLoading()
            loadUrl("about:blank")
            destroy()
        }
        webView = null
        super.onDestroy()
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

    companion object {
        private const val KEY_URL = "institution_url"
    }
}
