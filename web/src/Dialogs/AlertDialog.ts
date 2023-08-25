//AlertDialog extends Dialog
function AlertDialog(parent, message, then) {
	var zoom = parent.zoom;
	var style='margin-left:'+(zoom*10)+'px; color: #333; font-weight:bold; font-family: Arial, Helvetica, sans-serif; font-size: '+(zoom*28)+'px; border: '+(zoom*2)+'px solid silver;';
	var label = $(document.createElement('label')).html(message+' &nbsp;');
    var ok = $(document.createElement('input')).attr('type','button').attr('style',style+' width:'+(zoom*100)+'px; background-color: silver; -webkit-appearance: none;').val("Ok");
	var form = $(document.createElement('form')).append(label).append(this.input).append(ok);
    var click = ('ontouchstart' in document.documentElement) ? 'touchend' : 'click';
    ok.on(click, this.close.bind(this, then, true));
    form.on("submit", this.close.bind(this, then, true));
	Dialog.apply(this, [parent, form, then]);
}
AlertDialog.prototype = Object.create(Dialog.prototype);
AlertDialog.prototype.constructor = AlertDialog;