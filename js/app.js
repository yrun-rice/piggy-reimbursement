class App {
  constructor() {
    this.currentRole = localStorage.getItem('role');
    this.currentDetailId = null;
    this.init();
  }

  init() {
    if (this.currentRole) {
      this.showMainPage();
    } else {
      this.showLoginPage();
    }
  }

  showLoginPage() {
    document.getElementById('app').innerHTML = `
      <div class="login-page">
        <div class="login-title">🐷 猪猪报销系统 🐶</div>
        <div class="login-buttons">
          <button class="btn piggy-btn" onclick="app.login('piggy')">我是猪猪</button>
          <button class="btn doggy-btn" onclick="app.login('doggy')">我是狗子</button>
        </div>
      </div>
    `;
  }

  login(role) {
    this.currentRole = role;
    localStorage.setItem('role', role);
    this.showMainPage();
  }

  logout() {
    this.currentRole = null;
    localStorage.removeItem('role');
    this.showLoginPage();
  }

  showMainPage() {
    if (this.currentRole === 'piggy') {
      this.showPiggyUpload();
    } else {
      this.showDoggyList();
    }
  }

  showPiggyUpload() {
    document.getElementById('app').innerHTML = `
      <div class="container">
        <div class="page-header">
          <div class="page-title">上传报销资料</div>
          <div class="logout-link" onclick="app.logout()">退出</div>
        </div>
        <div class="form">
          <div class="form-item">
            <label class="form-label">上传图片</label>
            <div class="image-upload" onclick="document.getElementById('imageInput').click()">
              <img id="previewImage" style="display:none;">
              <span class="upload-text" id="uploadText">+ 点击上传图片</span>
            </div>
            <input type="file" id="imageInput" accept="image/*" style="display:none;" onchange="app.handleImageUpload(event)">
          </div>

          <div class="form-item">
            <label class="form-label">报销金额</label>
            <input type="number" id="amount" placeholder="请输入金额" step="0.01">
          </div>

          <div class="form-item">
            <label class="form-label">附言留言</label>
            <textarea id="remark" placeholder="请输入留言" maxlength="200"></textarea>
          </div>

          <button class="submit-btn" onclick="app.submitReimbursement()">提交报销</button>
        </div>

        <div class="nav-buttons">
          <button class="nav-btn" onclick="app.showPiggyHistory()">查看历史记录</button>
        </div>
      </div>
    `;
  }

  handleImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imageData = e.target.result;document.getElementById('previewImage').src = this.imageData;
        document.getElementById('previewImage').style.display = 'block';
        document.getElementById('uploadText').style.display = 'none';
      };
      reader.readAsDataURL(file);
    }
  }

  submitReimbursement() {
    const amount = document.getElementById('amount').value;
    const remark = document.getElementById('remark').value;

    if (!this.imageData || !amount) {
      alert('请填写完整信息');
      return;
    }

    db.addReimbursement({
      imageUrl: this.imageData,
      amount: parseFloat(amount),
      remark,
      status: 'pending'
    });

    alert('提交成功！');
    this.imageData = null;
    this.showPiggyUpload();
  }

  showPiggyHistory() {
    const records = db.getReimbursements();
    let html = `
      <div class="container">
        <div class="page-header">
          <div class="page-title">报销历史</div>
          <div class="logout-link" onclick="app.logout()">退出</div>
        </div>
        <div class="records">
    `;

    records.forEach(record => {
      const statusClass = record.status;
      const statusText = {
        pending: '待审批',
        approved: '已通过',
        rejected: '已拒绝'
      }[record.status];

      html += `
        <div class="record-item">
          <img src="${record.imageUrl}" onclick="app.showImageModal('${record.imageUrl}')">
          <div class="record-info">
            <div class="amount">¥${record.amount.toFixed(2)}</div>
            <div class="remark">${record.remark}</div>
            <div class="status ${statusClass}">${statusText}</div>
            ${record.feedback ? `<div class="feedback">反馈：${record.feedback}</div>` : ''}
          </div>
        </div>
      `;
    });

    html += `
        </div>
        <button class="back-btn" onclick="app.showPiggyUpload()">返回上传</button>
      </div>
    `;

    document.getElementById('app').innerHTML = html;
  }

  showDoggyList() {
    const pending = db.getReimbursements('pending');
    let html = `
      <div class="container">
        <div class="page-header">
          <div class="page-title">待审批报销</div>
          <div class="logout-link" onclick="app.logout()">退出</div>
        </div>
        <div class="approval-list">
    `;

    pending.forEach(item => {
      html += `
        <div class="approval-item" onclick="app.showApprovalDetail('${item.id}')">
          <img src="${item.imageUrl}">
          <div class="amount">¥${item.amount.toFixed(2)}</div>
          <div class="remark">${item.remark}</div>
          <div class="remark" style="font-size: 12px; color: #999;">${item.createdAt}</div>
        </div>
      `;
    });

    html += `
        </div>
      </div>
    `;

    document.getElementById('app').innerHTML = html;
  }

  showApprovalDetail(id) {
    const record = db.getReimbursementById(id);
    if (!record) return;

    this.currentDetailId = id;
    const html = `
      <div class="container">
        <div class="page-header">
          <div class="page-title">审批详情</div>
          <div class="logout-link" onclick="app.logout()">退出</div>
        </div>
        <div class="detail-page">
          <img src="${record.imageUrl}" class="detail-image">
          <div class="detail-info">
            <div class="info-item">
              <div class="info-label">金额：</div>
              <div class="info-value">¥${record.amount.toFixed(2)}</div>
            </div>
            <div class="info-item">
              <div class="info-label">留言：</div>
              <div class="info-value">${record.remark}</div>
            </div>
            <div class="info-item">
              <div class="info-label">时间：</div>
              <div class="info-value">${record.createdAt}</div>
            </div>
          </div>

          <div class="feedback-section">
            <label class="form-label">审批反馈</label>
            <textarea id="feedback" placeholder="输入反馈意见" maxlength="200"></textarea>
          </div>

          <div class="approval-buttons">
            <button class="approve-btn" onclick="app.approve()">通过</button>
            <button class="reject-btn" onclick="app.reject()">拒绝</button>
          </div>

          <button class="back-btn" onclick="app.showDoggyList()">返回列表</button>
        </div>
      </div>
    `;

    document.getElementById('app').innerHTML = html;
  }

  approve() {
    const feedback = document.getElementById('feedback').value;
    db.updateReimbursement(this.currentDetailId, {
      status: 'approved',
      feedback,
      approvedAt: new Date().toLocaleString('zh-CN')
    });
    alert('已通过');
    this.showDoggyList();
  }

  reject() {
    const feedback = document.getElementById('feedback').value;
    db.updateReimbursement(this.currentDetailId, {
      status: 'rejected',
      feedback,
      approvedAt: new Date().toLocaleString('zh-CN')
    });
    alert('已拒绝');
    this.showDoggyList();
  }

  showImageModal(src) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-content">
        <span class="modal-close" onclick="this.parentElement.parentElement.remove()">×</span>
        <img src="${src}" style="width: 100%; border-radius: 8px;">
      </div>
    `;
    document.body.appendChild(modal);
  }
}

const app = new App();
