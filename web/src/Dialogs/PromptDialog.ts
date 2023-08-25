//PromptDialog extends Dialog
function PromptDialog(parent, message, value, then) {
	var zoom = parent.zoom;
    var style='margin-left:'+(zoom*10)+'px; color: #333; font-weight:bold; font-family: Arial, Helvetica, sans-serif; font-size: '+(zoom*28)+'px; border: '+(zoom*2)+'px solid silver;';
	this.input = $(document.createElement('input')).attr('style',style+' width:'+(zoom*150)+'px;').val(value);
    var label = $(document.createElement('label')).html(message)
	var ok = $(document.createElement('input')).attr('type','button').attr('style',style+' width:'+(zoom*100)+'px; background-color: silver; -webkit-appearance: none;').val("Ok");
	var cancel = $(document.createElement('input')).attr('type','button').attr('style',style+' width:'+(zoom*130)+'px; background-color: silver; -webkit-appearance: none;').val("Cancel");
    var form = $(document.createElement('form')).append(label).append(this.input).append(ok).append(cancel);
    var click = ('ontouchstart' in document.documentElement) ? 'touchend' : 'click';
    ok.on(click, this.onOk.bind(this, then));
    cancel.on(click, this.close.bind(this, then, false));
    form.on("submit", this.onOk.bind(this, then));
	Dialog.apply(this, [parent, form, then]);
}
PromptDialog.prototype = Object.create(Dialog.prototype);
PromptDialog.prototype.constructor = PromptDialog;

PromptDialog.prototype.onOk = function(then) {
    this.close(then,this.input.val());
};
