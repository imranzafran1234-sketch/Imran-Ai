package com.imranai.assistant

import android.content.Intent
import android.os.Build
import android.provider.Settings
import android.service.quicksettings.Tile
import android.service.quicksettings.TileService

class ImranQuickSettingsTile : TileService() {
    override fun onClick() {
        super.onClick()
        val isActive = qsTile.state == Tile.STATE_ACTIVE
        if (isActive) {
            stopService(Intent(this, ImranAssistantOverlayService::class.java))
            qsTile.state = Tile.STATE_INACTIVE
        } else {
            if (!Settings.canDrawOverlays(this)) {
                val permIntent = Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                startActivityAndCollapse(permIntent)
                return
            }
            val serviceIntent = Intent(this, ImranAssistantOverlayService::class.java)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                startForegroundService(serviceIntent)
            } else {
                startService(serviceIntent)
            }
            qsTile.state = Tile.STATE_ACTIVE
        }
        qsTile.updateTile()
    }
}
