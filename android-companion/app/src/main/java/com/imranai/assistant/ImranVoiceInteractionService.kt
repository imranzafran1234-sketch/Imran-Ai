package com.imranai.assistant

import android.content.Intent
import android.service.voice.VoiceInteractionService

class ImranVoiceInteractionService : VoiceInteractionService() {
    override fun onReady() {
        super.onReady()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val launch = Intent(this, MainActivity::class.java).apply {
            action = Intent.ACTION_ASSIST
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        startActivity(launch)
        return START_NOT_STICKY
    }
}
