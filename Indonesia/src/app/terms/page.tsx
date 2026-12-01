import type { Metadata } from 'next';
import LegalPage, { type LegalContent } from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Terms of service for AurVeZly Cloud: VPS, VDS, shared hosting, Minecraft servers, and AI model access.',
};

/** English copy of the Terms of Service. */
const en: LegalContent = {
  title: 'Terms of Service',
  summary: 'Rules for using the cloud, hosting, game server, and AI model services at AurVeZly Cloud.',
  sections: [
    {
      id: 'definitions',
      title: '1. Definitions',
      body: (
        <>
          <p>
            <strong>AurVeZly Cloud</strong> (&ldquo;we&rdquo;, &ldquo;the platform&rdquo;) is a cloud and digital
            services provider covering Virtual Private Server (VPS), Virtual Dedicated Server (VDS), shared hosting,
            Minecraft servers, and AI model access through an API gateway.
          </p>
          <p>
            <strong>User</strong> means any person or business entity that registers, pays for, or uses the service.{' '}
            <strong>Account</strong> means the access identity created by the user on the platform.{' '}
            <strong>Service</strong> means all paid and free products provided by the platform.
          </p>
        </>
      ),
    },
    {
      id: 'acceptance',
      title: '2. Acceptance of Terms',
      body: (
        <>
          <p>
            By registering, making a payment, or using the service, the user confirms they have read, understood, and
            accepted these Terms of Service together with the Privacy Policy and Refund Policy, which form a single
            agreement.
          </p>
          <p>
            The user must be at least 18 years old or have lawful permission from a parent or guardian. Where the user
            acts on behalf of a business entity, the user confirms authority to bind that entity.
          </p>
        </>
      ),
    },
    {
      id: 'usage',
      title: '3. Service Usage Terms',
      body: (
        <>
          <p>The user is fully responsible for all activity occurring on their account and services.</p>
          <ul>
            <li>Access credentials (passwords, SSH keys, API keys) are confidential and must not be shared.</li>
            <li>The user must maintain server security configuration, including software updates.</li>
            <li>The user must comply with the laws of the Republic of Indonesia and applicable jurisdictions.</li>
            <li>The user must use resources within the limits of the ordered plan.</li>
            <li>The user must report suspected account misuse to us through the official contact channel.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'prohibited',
      title: '4. Prohibited Activities',
      body: (
        <>
          <p>We may suspend or terminate the service without prior notice if the following activity is found:</p>
          <ul>
            <li>
              <strong>Cyber attacks:</strong> Distributed Denial of Service (DDoS), mass port scanning, brute force,
              or exploitation of third-party systems.
            </li>
            <li>
              <strong>Phishing and fraud:</strong> creating fake sites or emails to steal data, including investment
              schemes and fraud disguised as financial services.
            </li>
            <li>
              <strong>Unauthorized cryptocurrency mining:</strong> mining coins on plans not intended for it, or
              mining that places excessive load on resources.
            </li>
            <li>
              <strong>Illegal content:</strong> child sexual abuse material, unlicensed gambling, violent content,
              malware distribution, and copyright infringement.
            </li>
            <li>
              <strong>API abuse:</strong> using API keys for spam, aggressive scraping, generating misleading content,
              or attempting to bypass quota limits and security mechanisms.
            </li>
            <li>
              <strong>Spam and bulk mailing:</strong> sending bulk email or messages without recipient consent.
            </li>
            <li>
              <strong>Other legal violations:</strong> any activity that violates applicable laws and regulations.
            </li>
          </ul>
          <p>
            Violations may result in immediate suspension, data deletion, and/or reporting to the competent
            authorities, without any obligation to refund.
          </p>
        </>
      ),
    },
    {
      id: 'payment',
      title: '5. Payment and Renewal',
      body: (
        <>
          <p>
            All payments are processed through an official payment gateway (Midtrans) supporting QRIS, e-wallets, and
            Virtual Accounts. We do not accept payments outside the official channels listed on the platform.
          </p>
          <ul>
            <li>Prices are listed in Indonesian Rupiah and may change with prior notice.</li>
            <li>The service becomes active once payment is confirmed by the payment gateway.</li>
            <li>
              Renewal can be performed manually through the dashboard. Where automatic renewal is enabled, the user
              agrees to recurring billing according to the selected cycle.
            </li>
            <li>Invoices are issued electronically and are available in the account dashboard.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'suspension',
      title: '6. Suspension and Termination',
      body: (
        <>
          <p>The service may be suspended under any of the following conditions:</p>
          <ul>
            <li>Payment passes the due date stated on the invoice.</li>
            <li>There is an indication of a Terms of Service violation or a valid abuse report.</li>
            <li>Outstanding fees remain from a previous billing cycle.</li>
          </ul>
          <p>
            For suspension due to late payment, user data is retained for a limited grace period. If the grace period
            ends without payment resolution, the service and its data may be permanently deleted. We are not liable
            for data loss resulting from such deletion.
          </p>
          <p>
            The user may stop the service at any time through the dashboard. Termination does not cancel payment
            obligations for the period already in progress.
          </p>
        </>
      ),
    },
    {
      id: 'sla',
      title: '7. Service Level and Maintenance',
      body: (
        <>
          <p>
            We target 99.9% monthly service availability, calculated excluding scheduled maintenance. This target is a
            best-effort commitment and not a warranty without exception.
          </p>
          <ul>
            <li>Scheduled maintenance is announced through the dashboard or email before execution.</li>
            <li>Emergency maintenance may be performed without prior notice to prevent wider disruption.</li>
            <li>
              Disruptions caused by user configuration, third-party networks, or force majeure are not counted as SLA
              breaches.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: 'liability',
      title: '8. Limitation of Liability',
      body: (
        <>
          <p>
            The service is provided &ldquo;as is&rdquo;. To the extent permitted by law, our liability for any loss is
            limited to the maximum value of the relevant service payment in the last billing cycle.
          </p>
          <p>
            We are not liable for loss of profit, data loss caused by user negligence, third-party service
            disruptions, or other indirect losses. The user is responsible for maintaining their own data backups.
          </p>
        </>
      ),
    },
    {
      id: 'intellectual-property',
      title: '9. Intellectual Property',
      body: (
        <p>
          All trademarks, logos, code, and platform materials belong to AurVeZly Cloud or its licensors. Users may not
          copy, resell, or distribute such materials without written permission. Content uploaded by users remains the
          property of the user, with a limited license granted to us only as needed to operate the service.
        </p>
      ),
    },
    {
      id: 'changes',
      title: '10. Changes to Terms',
      body: (
        <p>
          We may update these Terms of Service from time to time. Material changes are announced via the registered
          email or a dashboard notification. Use of the service after the effective date of a change constitutes
          acceptance of the updated terms.
        </p>
      ),
    },
    {
      id: 'governing-law',
      title: '11. Governing Law',
      body: (
        <p>
          These terms are governed by the laws of the Republic of Indonesia. Disputes are first resolved through
          deliberation; if no agreement is reached, the parties agree to resolve them through the competent courts in
          Indonesia.
        </p>
      ),
    },
  ],
};

/** Indonesian copy of the Terms of Service. */
const id: LegalContent = {
  title: 'Syarat & Ketentuan',
  summary: 'Aturan penggunaan layanan cloud, hosting, server game, dan akses model AI di AurVeZly Cloud.',
  sections: [
    {
      id: 'definitions',
      title: '1. Definisi',
      body: (
        <>
          <p>
            <strong>AurVeZly Cloud</strong> (&ldquo;kami&rdquo;, &ldquo;platform&rdquo;) adalah penyedia layanan
            komputasi awan dan digital yang mencakup Virtual Private Server (VPS), Virtual Dedicated Server (VDS),
            shared hosting, server Minecraft, serta akses model AI melalui API gateway.
          </p>
          <p>
            <strong>Pengguna</strong> adalah setiap orang atau badan usaha yang mendaftar, membayar, atau menggunakan
            layanan. <strong>Akun</strong> adalah identitas akses yang dibuat pengguna pada platform.{' '}
            <strong>Layanan</strong> adalah seluruh produk berbayar maupun gratis yang disediakan platform.
          </p>
        </>
      ),
    },
    {
      id: 'acceptance',
      title: '2. Penerimaan Ketentuan',
      body: (
        <>
          <p>
            Dengan mendaftar, melakukan pembayaran, atau menggunakan layanan, pengguna menyatakan telah membaca,
            memahami, dan menyetujui seluruh isi Syarat &amp; Ketentuan ini beserta Kebijakan Privasi dan Kebijakan
            Refund yang menjadi satu kesatuan.
          </p>
          <p>
            Pengguna wajib berusia minimal 18 tahun atau memiliki izin sah dari orang tua/wali. Apabila pengguna
            bertindak atas nama badan usaha, pengguna menyatakan berwenang mengikat badan usaha tersebut.
          </p>
        </>
      ),
    },
    {
      id: 'usage',
      title: '3. Ketentuan Penggunaan Layanan',
      body: (
        <>
          <p>Pengguna bertanggung jawab penuh atas seluruh aktivitas yang terjadi pada akun dan layanannya.</p>
          <ul>
            <li>Data akses (kata sandi, kunci SSH, API key) bersifat rahasia dan tidak boleh dibagikan.</li>
            <li>Pengguna wajib menjaga konfigurasi keamanan server, termasuk pembaruan perangkat lunak.</li>
            <li>Pengguna wajib mematuhi hukum yang berlaku di Republik Indonesia dan yurisdiksi terkait.</li>
            <li>Pengguna wajib menggunakan sumber daya sesuai batas paket yang dipesan.</li>
            <li>Pengguna wajib melaporkan dugaan penyalahgunaan akun kepada kami melalui kontak resmi.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'prohibited',
      title: '4. Aktivitas yang Dilarang',
      body: (
        <>
          <p>
            Kami berhak menangguhkan atau menghentikan layanan tanpa pemberitahuan sebelumnya apabila ditemukan
            aktivitas berikut:
          </p>
          <ul>
            <li>
              <strong>Serangan siber:</strong> Distributed Denial of Service (DDoS), port scanning massal, brute
              force, atau eksploitasi terhadap sistem pihak lain.
            </li>
            <li>
              <strong>Phishing dan penipuan:</strong> pembuatan situs atau email palsu untuk mencuri data, termasuk
              skema investasi dan penipuan berkedok layanan keuangan.
            </li>
            <li>
              <strong>Penambangan kripto tanpa izin:</strong> mining koin pada paket yang tidak ditujukan untuk itu,
              atau mining yang membebani sumber daya secara berlebihan.
            </li>
            <li>
              <strong>Konten ilegal:</strong> materi pornografi anak, perjudian tanpa izin, konten kekerasan,
              penyebaran malware, serta pelanggaran hak cipta.
            </li>
            <li>
              <strong>Penyalahgunaan API:</strong> penggunaan API key untuk spam, scraping agresif, pembuatan konten
              menyesatkan, atau upaya melewati batas kuota dan mekanisme keamanan.
            </li>
            <li>
              <strong>Spam dan mailing massal:</strong> pengiriman email atau pesan massal tanpa persetujuan penerima.
            </li>
            <li>
              <strong>Pelanggaran hukum lain:</strong> aktivitas apa pun yang melanggar peraturan perundang-undangan
              yang berlaku.
            </li>
          </ul>
          <p>
            Pelanggaran dapat mengakibatkan penangguhan segera, penghapusan data, dan/atau pelaporan kepada otoritas
            yang berwenang, tanpa kewajiban pengembalian dana.
          </p>
        </>
      ),
    },
    {
      id: 'payment',
      title: '5. Pembayaran dan Perpanjangan',
      body: (
        <>
          <p>
            Seluruh pembayaran diproses melalui payment gateway resmi (Midtrans) yang mendukung QRIS, e-wallet, dan
            Virtual Account. Kami tidak menerima pembayaran di luar kanal resmi yang tercantum pada platform.
          </p>
          <ul>
            <li>Harga yang tercantum dalam Rupiah dan dapat berubah dengan pemberitahuan sebelumnya.</li>
            <li>Layanan aktif setelah pembayaran terkonfirmasi oleh payment gateway.</li>
            <li>
              Perpanjangan dapat dilakukan secara manual melalui dashboard. Apabila fitur perpanjangan otomatis
              diaktifkan, pengguna menyetujui penagihan berkala sesuai siklus yang dipilih.
            </li>
            <li>Invoice diterbitkan secara elektronik dan tersedia pada dashboard akun.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'suspension',
      title: '6. Penangguhan dan Penghentian Layanan',
      body: (
        <>
          <p>Layanan dapat ditangguhkan apabila terjadi salah satu kondisi berikut:</p>
          <ul>
            <li>Pembayaran melewati jatuh tempo yang tertera pada invoice.</li>
            <li>Terdapat indikasi pelanggaran Syarat &amp; Ketentuan atau laporan penyalahgunaan yang valid.</li>
            <li>Terjadi tunggakan biaya dari siklus penagihan sebelumnya.</li>
          </ul>
          <p>
            Pada penangguhan karena keterlambatan pembayaran, data pengguna disimpan untuk masa tenggang terbatas.
            Setelah masa tenggang berakhir tanpa penyelesaian pembayaran, layanan dan datanya dapat dihapus secara
            permanen. Kami tidak bertanggung jawab atas kehilangan data akibat penghapusan tersebut.
          </p>
          <p>
            Pengguna dapat menghentikan layanan kapan saja melalui dashboard. Penghentian tidak membatalkan kewajiban
            pembayaran atas periode yang telah berjalan.
          </p>
        </>
      ),
    },
    {
      id: 'sla',
      title: '7. Tingkat Layanan dan Pemeliharaan',
      body: (
        <>
          <p>
            Kami menargetkan ketersediaan layanan (uptime) sebesar 99,9% per bulan, dihitung di luar pemeliharaan
            terjadwal. Target ini merupakan komitmen usaha terbaik (best effort) dan bukan jaminan tanpa pengecualian.
          </p>
          <ul>
            <li>Pemeliharaan terjadwal diinformasikan melalui dashboard atau email sebelum pelaksanaan.</li>
            <li>
              Pemeliharaan darurat dapat dilakukan tanpa pemberitahuan awal untuk mencegah gangguan yang lebih luas.
            </li>
            <li>
              Gangguan yang disebabkan oleh konfigurasi pengguna, jaringan pihak ketiga, atau force majeure tidak
              dihitung sebagai pelanggaran SLA.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: 'liability',
      title: '8. Batasan Tanggung Jawab',
      body: (
        <>
          <p>
            Layanan disediakan &ldquo;sebagaimana adanya&rdquo;. Sejauh diizinkan hukum, tanggung jawab kami atas
            kerugian apa pun dibatasi maksimal sebesar nilai pembayaran layanan terkait dalam satu siklus penagihan
            terakhir.
          </p>
          <p>
            Kami tidak bertanggung jawab atas kehilangan keuntungan, kehilangan data akibat kelalaian pengguna,
            gangguan layanan pihak ketiga, maupun kerugian tidak langsung lainnya. Pengguna bertanggung jawab
            menyimpan cadangan (backup) data secara mandiri.
          </p>
        </>
      ),
    },
    {
      id: 'intellectual-property',
      title: '9. Kekayaan Intelektual',
      body: (
        <p>
          Seluruh merek, logo, kode, dan materi platform merupakan milik AurVeZly Cloud atau pemberi lisensinya.
          Pengguna tidak diperkenankan menyalin, menjual ulang, atau mendistribusikan materi tersebut tanpa izin
          tertulis. Konten yang diunggah pengguna tetap menjadi milik pengguna, dengan lisensi terbatas kepada kami
          sebatas diperlukan untuk mengoperasikan layanan.
        </p>
      ),
    },
    {
      id: 'changes',
      title: '10. Perubahan Ketentuan',
      body: (
        <p>
          Kami dapat memperbarui Syarat &amp; Ketentuan ini dari waktu ke waktu. Perubahan material diinformasikan
          melalui email terdaftar atau pemberitahuan pada dashboard. Penggunaan layanan setelah tanggal berlaku
          perubahan dianggap sebagai persetujuan atas ketentuan yang diperbarui.
        </p>
      ),
    },
    {
      id: 'governing-law',
      title: '11. Hukum yang Berlaku',
      body: (
        <p>
          Ketentuan ini diatur oleh hukum Republik Indonesia. Perselisihan diselesaikan terlebih dahulu secara
          musyawarah; apabila tidak tercapai kesepakatan, para pihak sepakat menyelesaikannya melalui pengadilan yang
          berwenang di Indonesia.
        </p>
      ),
    },
  ],
};

export default function TermsPage() {
  return <LegalPage content={{ en, id }} updated="November 2026" />;
}
