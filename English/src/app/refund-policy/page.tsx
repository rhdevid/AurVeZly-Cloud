import type { Metadata } from 'next';
import LegalPage, { type LegalContent } from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Refund Policy',
  description:
    'Refund terms for AurVeZly Cloud digital services: eligibility, exclusions, and processing time.',
};

/** English copy of the Refund Policy. */
const en: LegalContent = {
  title: 'Refund Policy',
  summary: 'Eligibility, exclusions, and processing time for refunds on AurVeZly Cloud digital services.',
  sections: [
    {
      id: 'summary',
      title: '1. Policy Summary',
      body: (
        <>
          <p>
            AurVeZly Cloud provides digital products that are usable immediately after payment is confirmed. Because of
            this nature, refunds are not automatic for every purchase; they follow the conditions and exclusions on
            this page.
          </p>
          <p>
            We are committed to resolving every request fairly. If a service fails to activate due to a fault in our
            system, the user is entitled to a full refund.
          </p>
        </>
      ),
    },
    {
      id: 'eligibility',
      title: '2. Refund Eligibility',
      body: (
        <>
          <p>A refund request can be processed when all of the following conditions are met:</p>
          <ul>
            <li>
              The service <strong>failed to activate</strong> due to an internal system fault within the first{' '}
              <strong>24 hours</strong> after payment was confirmed.
            </li>
            <li>The request is submitted within <strong>3×24 hours</strong> of the payment.</li>
            <li>The service has not been used productively and there is no Terms of Service violation.</li>
            <li>The user provides valid proof of payment (transaction ID or invoice).</li>
            <li>The request comes from the legitimate account owner, sent from the registered official email.</li>
          </ul>
          <p>
            If the service is already active and running normally, a refund may be considered case by case with an
            administrative fee deduction and charges for usage already consumed.
          </p>
        </>
      ),
    },
    {
      id: 'exclusions',
      title: '3. Non-Refundable Services',
      body: (
        <>
          <p>Refunds are <strong>not</strong> granted under the following conditions:</p>
          <ul>
            <li>
              <strong>Resource consumption:</strong> payments already used for server resource usage, bandwidth, or AI
              tokens that have been consumed.
            </li>
            <li>
              <strong>Terms violation:</strong> accounts suspended or terminated for violating the Terms of Service,
              including illegal activity and API abuse.
            </li>
            <li>
              <strong>User error:</strong> choosing the wrong plan, wrong operating system, or a configuration that
              does not match the need, after the service is active.
            </li>
            <li>
              <strong>Software incompatibility:</strong> third-party applications that are incompatible with an
              already-active service.
            </li>
            <li>
              <strong>Renewals and upgrades:</strong> renewal or upgrade payments already processed, unless a system
              failure occurred.
            </li>
            <li>
              <strong>Domains and third-party licenses:</strong> fees already paid to a registrar or external vendor
              that cannot be withdrawn.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: 'how-to-request',
      title: '4. How to Request a Refund',
      body: (
        <>
          <p>
            Send an email to <a href="mailto:rhdevofficial29@gmail.com">rhdevofficial29@gmail.com</a> with the subject{' '}
            <strong>&ldquo;Refund Request — [Invoice ID]&rdquo;</strong> and include the following information:
          </p>
          <ul>
            <li>Full name and the email registered on the account.</li>
            <li>Invoice ID or payment gateway transaction ID.</li>
            <li>Payment date and amount.</li>
            <li>Name of the service or plan purchased.</li>
            <li>A brief explanation of the reason, with screenshots where relevant.</li>
          </ul>
          <p>
            Incomplete requests will be returned for completion. We will send confirmation of receipt within 24 hours
            on business days.
          </p>
        </>
      ),
    },
    {
      id: 'processing-time',
      title: '5. Estimated Processing Time',
      body: (
        <>
          <p>
            Once a request is approved, funds are returned within <strong>3–7 business days</strong> to the original
            bank account or e-wallet used at payment.
          </p>
          <ul>
            <li>Processing may take longer if the payment gateway requires additional verification.</li>
            <li>Refunds can only be sent to the same payment source as the original transaction.</li>
            <li>Transfer or third-party administrative fees (if any) may reduce the refunded amount.</li>
            <li>Request status is communicated by email at every stage.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'disputes',
      title: '6. Payment Disputes',
      body: (
        <p>
          We encourage users to contact us before filing a dispute (chargeback) with the payment provider. Most issues
          can be resolved faster through the official support channel. A chargeback filed without prior communication
          may result in account suspension during the verification process.
        </p>
      ),
    },
    {
      id: 'changes',
      title: '7. Policy Changes',
      body: (
        <p>
          This policy may be updated at any time. The applicable version is the latest one published on this page.
          Changes do not apply retroactively to requests already approved.
        </p>
      ),
    },
  ],
};

/** Indonesian copy of the Refund Policy. */
const id: LegalContent = {
  title: 'Kebijakan Pengembalian Dana',
  summary: 'Syarat, pengecualian, dan estimasi waktu proses pengembalian dana untuk layanan digital AurVeZly Cloud.',
  sections: [
    {
      id: 'summary',
      title: '1. Ringkasan Kebijakan',
      body: (
        <>
          <p>
            AurVeZly Cloud menyediakan produk digital yang langsung dapat dipakai setelah pembayaran terkonfirmasi.
            Karena sifatnya, pengembalian dana tidak berlaku otomatis untuk setiap pembelian, melainkan mengikuti
            syarat dan pengecualian pada halaman ini.
          </p>
          <p>
            Kami berkomitmen menyelesaikan setiap pengajuan secara adil. Apabila layanan gagal aktif karena gangguan
            pada sistem kami, pengguna berhak mengajukan pengembalian dana penuh.
          </p>
        </>
      ),
    },
    {
      id: 'eligibility',
      title: '2. Syarat Pengajuan Refund',
      body: (
        <>
          <p>Pengajuan pengembalian dana dapat diproses apabila memenuhi seluruh kondisi berikut:</p>
          <ul>
            <li>
              Layanan <strong>gagal aktif</strong> akibat gangguan sistem internal kami dalam <strong>24 jam</strong>{' '}
              pertama sejak pembayaran terkonfirmasi.
            </li>
            <li>Pengajuan dikirim maksimal <strong>3×24 jam</strong> sejak pembayaran dilakukan.</li>
            <li>Layanan belum digunakan secara produktif dan tidak ada pelanggaran Syarat &amp; Ketentuan.</li>
            <li>Pengguna menyertakan bukti pembayaran yang valid (ID transaksi atau invoice).</li>
            <li>Pengajuan berasal dari pemilik akun yang sah, dikirim melalui email resmi terdaftar.</li>
          </ul>
          <p>
            Apabila layanan sudah aktif dan berjalan normal, pengajuan refund dapat dipertimbangkan secara kasuistis
            dengan potongan biaya administrasi dan biaya pemakaian yang telah berjalan.
          </p>
        </>
      ),
    },
    {
      id: 'exclusions',
      title: '3. Layanan yang Tidak Dapat Di-refund',
      body: (
        <>
          <p>Pengembalian dana <strong>tidak</strong> diberikan untuk kondisi berikut:</p>
          <ul>
            <li>
              <strong>Pemakaian sumber daya:</strong> pembayaran yang sudah terpakai untuk pemakaian resource server,
              bandwidth, atau token AI yang telah dikonsumsi.
            </li>
            <li>
              <strong>Pelanggaran ketentuan:</strong> akun yang ditangguhkan atau dihentikan karena melanggar Syarat
              &amp; Ketentuan, termasuk aktivitas ilegal dan penyalahgunaan API.
            </li>
            <li>
              <strong>Kesalahan pengguna:</strong> salah memilih paket, salah sistem operasi, atau konfigurasi yang
              tidak sesuai kebutuhan, setelah layanan aktif.
            </li>
            <li>
              <strong>Ketidakcocokan perangkat lunak:</strong> aplikasi pihak ketiga yang tidak kompatibel dengan
              layanan yang telah aktif.
            </li>
            <li>
              <strong>Perpanjangan dan upgrade:</strong> pembayaran perpanjangan atau peningkatan paket yang sudah
              diproses, kecuali terjadi kegagalan sistem.
            </li>
            <li>
              <strong>Domain dan lisensi pihak ketiga:</strong> biaya yang sudah dibayarkan kepada registrar atau
              vendor eksternal dan tidak dapat ditarik kembali.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: 'how-to-request',
      title: '4. Cara Mengajukan Refund',
      body: (
        <>
          <p>
            Kirim email ke <a href="mailto:rhdevofficial29@gmail.com">rhdevofficial29@gmail.com</a> dengan subjek{' '}
            <strong>&ldquo;Pengajuan Refund — [ID Invoice]&rdquo;</strong> dan sertakan informasi berikut:
          </p>
          <ul>
            <li>Nama lengkap dan email yang terdaftar pada akun.</li>
            <li>ID invoice atau ID transaksi payment gateway.</li>
            <li>Tanggal dan nominal pembayaran.</li>
            <li>Nama layanan atau paket yang dibeli.</li>
            <li>Penjelasan singkat alasan pengajuan, disertai tangkapan layar bila relevan.</li>
          </ul>
          <p>
            Pengajuan yang tidak lengkap akan kami kembalikan untuk dilengkapi. Kami akan mengirim konfirmasi
            penerimaan pengajuan dalam 1×24 jam pada hari kerja.
          </p>
        </>
      ),
    },
    {
      id: 'processing-time',
      title: '5. Estimasi Waktu Proses',
      body: (
        <>
          <p>
            Setelah pengajuan disetujui, dana dikembalikan dalam <strong>3–7 hari kerja</strong> ke rekening bank atau
            e-wallet asal yang digunakan saat pembayaran.
          </p>
          <ul>
            <li>Waktu proses dapat lebih lama apabila terdapat verifikasi tambahan dari payment gateway.</li>
            <li>Pengembalian hanya dapat dikirim ke sumber pembayaran yang sama dengan transaksi asal.</li>
            <li>
              Biaya transfer atau biaya administrasi pihak ketiga (jika ada) dapat mengurangi nominal pengembalian.
            </li>
            <li>Status pengajuan diinformasikan melalui email pada setiap tahap.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'disputes',
      title: '6. Sengketa Pembayaran',
      body: (
        <p>
          Kami mengimbau pengguna menghubungi kami terlebih dahulu sebelum mengajukan sengketa (chargeback) kepada
          penyedia pembayaran. Sebagian besar permasalahan dapat diselesaikan lebih cepat melalui jalur dukungan
          resmi. Pengajuan chargeback tanpa komunikasi sebelumnya dapat mengakibatkan penangguhan akun selama proses
          verifikasi.
        </p>
      ),
    },
    {
      id: 'changes',
      title: '7. Perubahan Kebijakan',
      body: (
        <p>
          Kebijakan ini dapat diperbarui sewaktu-waktu. Versi yang berlaku adalah versi terbaru yang dipublikasikan
          pada halaman ini. Perubahan tidak berlaku surut terhadap pengajuan yang telah disetujui sebelumnya.
        </p>
      ),
    },
  ],
};

export default function RefundPolicyPage() {
  return <LegalPage content={{ en, id }} updated="November 2026" />;
}
