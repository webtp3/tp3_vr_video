CREATE TABLE tt_content (
    tx_tp3vrvideo_video int(11) unsigned DEFAULT '0' NOT NULL,
    tx_tp3vrvideo_poster int(11) unsigned DEFAULT '0' NOT NULL,
    tx_tp3vrvideo_projection varchar(20) DEFAULT '360' NOT NULL,
    tx_tp3vrvideo_autoplay tinyint(1) unsigned DEFAULT '0' NOT NULL,
    tx_tp3vrvideo_muted tinyint(1) unsigned DEFAULT '1' NOT NULL,
    tx_tp3vrvideo_loop tinyint(1) unsigned DEFAULT '0' NOT NULL,
    tx_tp3vrvideo_controls tinyint(1) unsigned DEFAULT '1' NOT NULL,
    tx_tp3vrvideo_start_button_label varchar(255) DEFAULT 'VR starten' NOT NULL
);

CREATE TABLE tx_tp3vrvideo_domain_model_hotspot (
    uid int(11) NOT NULL auto_increment,
    pid int(11) unsigned DEFAULT '0' NOT NULL,
    tt_content int(11) unsigned DEFAULT '0' NOT NULL,
    sorting int(11) unsigned DEFAULT '0' NOT NULL,
    tstamp int(11) unsigned DEFAULT '0' NOT NULL,
    crdate int(11) unsigned DEFAULT '0' NOT NULL,
    deleted tinyint(1) unsigned DEFAULT '0' NOT NULL,
    hidden tinyint(1) unsigned DEFAULT '0' NOT NULL,
    title varchar(255) DEFAULT '' NOT NULL,
    bodytext text,
    link varchar(2048) DEFAULT '' NOT NULL,
    yaw decimal(8,2) DEFAULT '0.00' NOT NULL,
    pitch decimal(8,2) DEFAULT '0.00' NOT NULL,
    distance decimal(8,2) DEFAULT '4.00' NOT NULL,
    marker_image int(11) unsigned DEFAULT '0' NOT NULL,
    marker_width decimal(6,2) DEFAULT '0.40' NOT NULL,
    color varchar(20) DEFAULT '#ff3b30' NOT NULL,
    PRIMARY KEY (uid),
    KEY parent (pid),
    KEY tt_content (tt_content)
);
