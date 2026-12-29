"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Pause, Play } from "lucide-react";
import { RouteLink } from "@/app/RouteTransition";
import { useT } from "@/src/lib/i18n";
import ContactWaves from "./ContactWaves";
import styles from "./contact.module.css";

const contactEmail = "toro.org.work@gmail.com";

export default function ContactPage() {
  const { t } = useT();
  const contact = t.contact;
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "" });
  const [wavesPaused, setWavesPaused] = useState(false);
  const confirmation = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status === "success") confirmation.current?.focus();
  }, [status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setStatus("success");
        setForm({ name: "", email: "", company: "", message: "" });
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <section className={styles.contact} aria-labelledby="contact-title">
      <div className={styles.seascape} aria-hidden="true">
        <ContactWaves className={styles.waves} paused={wavesPaused} />
      </div>
      <div className={`${styles.wrap} ${styles.layout}`}>
        <header className={styles.introduction} data-reveal-group>
          <h1 id="contact-title" className={`font-display ${styles.title}`}>
            {contact.title} <span className={styles.brand}>TORO</span>
          </h1>
          <p>{contact.body}</p>
          <a href={`mailto:${contactEmail}`} className={styles.email}>
            <span>{contactEmail}</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <RouteLink href="/explorer/TORO-01" className={styles.sample}>
            <span>{contact.sample}</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </RouteLink>
        </header>

        {status === "success" ? (
          <div className={`${styles.panel} ${styles.confirmation}`}>
            <Check size={28} aria-hidden="true" />
            <h2 ref={confirmation} tabIndex={-1} className="font-display">{contact.success.title}</h2>
            <p>{contact.success.body}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={styles.panel} aria-labelledby="contact-form-title" data-reveal-group>
            <h2 id="contact-form-title" className="font-display">{contact.form.title}</h2>
            <div className={styles.fieldRow} data-reveal-group>
              <div className={styles.field}>
                <label htmlFor="contact-name">{contact.labels.name}</label>
                <input
                  id="contact-name"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="contact-email">{contact.labels.email}</label>
                <input
                  id="contact-email"
                  autoComplete="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-company">{contact.form.company}</label>
              <input
                id="contact-company"
                autoComplete="organization"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-message">{contact.labels.message}</label>
              <textarea
                id="contact-message"
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
            </div>

            {status === "error" && (
              <p className={styles.error} role="alert">{contact.error.body}</p>
            )}

            <button type="submit" disabled={status === "sending"} className={`${styles.action} buoy`}>
              {status === "sending" ? contact.form.sending : contact.form.submit}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </form>
        )}
      </div>
      <button
        type="button"
        className={styles.motion}
        aria-label={wavesPaused ? contact.motion.play : contact.motion.pause}
        onClick={() => setWavesPaused((paused) => !paused)}
      >
        {wavesPaused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
      </button>
    </section>
  );
}
