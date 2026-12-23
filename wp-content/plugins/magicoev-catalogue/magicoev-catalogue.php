<?php
/**
 * Plugin Name: MAGICOCASE 产品管理
 * Description: 双语产品、产品分类、材质、品牌车型、询价管理，与 MAGICOCASE 前台同步。
 * Version: 1.0.0
 * Requires PHP: 7.4
 */
if (!defined('ABSPATH')) exit;
define('MEV_CATALOGUE_VER','1.0.0');
function mev_types() {
    register_post_type('mev_product', [
        'labels'=>['name'=>'产品管理','singular_name'=>'产品','add_new'=>'添加产品','add_new_item'=>'添加新产品','edit_item'=>'编辑产品','all_items'=>'全部产品','search_items'=>'搜索产品','not_found'=>'暂无产品'],
        'public'=>true,'publicly_queryable'=>false,'show_ui'=>true,'show_in_rest'=>true,'menu_icon'=>'dashicons-products','menu_position'=>25,'supports'=>['title','editor','thumbnail','page-attributes'],'has_archive'=>false,'rewrite'=>false
    ]);
    foreach (['mev_category'=>['产品分类','产品分类'],'mev_material'=>['产品材质','产品材质'],'mev_vehicle'=>['汽车品牌 / 车型','品牌 / 车型']] as $key=>$labels) {
        register_taxonomy($key,['mev_product'],[
            'labels'=>['name'=>$labels[0],'singular_name'=>$labels[1],'search_items'=>'搜索'.$labels[0],'all_items'=>'全部'.$labels[0],'edit_item'=>'编辑'.$labels[1],'add_new_item'=>'添加'.$labels[1],'new_item_name'=>'新'.$labels[1],'menu_name'=>$labels[0]],
            'hierarchical'=>true,'public'=>true,'show_ui'=>true,'show_in_rest'=>true,'show_admin_column'=>true,'rewrite'=>false
        ]);
    }
    register_post_type('mev_inquiry', [
        'labels'=>['name'=>'客户询价','singular_name'=>'询价','all_items'=>'全部询价','edit_item'=>'查看询价','add_new'=>'添加','search_items'=>'搜索询价'],
        'public'=>false,'show_ui'=>true,'show_in_rest'=>false,'menu_icon'=>'dashicons-email-alt','menu_position'=>26,'supports'=>['title','editor'],'capability_type'=>'post','capabilities'=>['create_posts'=>'do_not_allow','edit_post'=>'manage_options','read_post'=>'manage_options','delete_post'=>'manage_options','edit_posts'=>'manage_options','edit_others_posts'=>'manage_options','read_private_posts'=>'manage_options','delete_posts'=>'manage_options','publish_posts'=>'manage_options'],'map_meta_cap'=>false
    ]);
}
add_action('init','mev_types');
function mev_seed_data(){ $file=__DIR__.'/seed.json'; $data=json_decode(file_get_contents($file),true); return is_array($data)?$data:[]; }
function mev_term($taxonomy,$name,$zh='',$parent=0,$slug='') {
    $args=['parent'=>(int)$parent]; if($slug) $args['slug']=$slug;
    $existing=term_exists($name,$taxonomy,(int)$parent);
    if(!$existing) $existing=wp_insert_term($name,$taxonomy,$args);
    if(is_wp_error($existing))return 0;
    $id=(int)(is_array($existing)?$existing['term_id']:$existing);
    if($zh && !get_term_meta($id,'mev_zh',true))update_term_meta($id,'mev_zh',$zh);
    return $id;
}
function mev_install(){
    mev_types();
    if(get_option('mev_seeded_v1')) return;
    $seed=mev_seed_data(); $tr=$seed['translations']??[]; $categories=[];$materials=[];$vehicles=[];
    foreach($seed['categories']??[] as $v)$categories[$v]=mev_term('mev_category',$v,$tr[$v]??$v);
    foreach($seed['materials']??[] as $v)$materials[$v]=mev_term('mev_material',$v,$tr[$v]??$v);
    foreach($seed['brands']??[] as $brand=>$models){
        $parent=mev_term('mev_vehicle',$brand,$tr[$brand]??$brand,0,sanitize_title($brand));$vehicles[$brand]=$parent;
        foreach($models as $model)mev_term('mev_vehicle',$model,$tr[$model]??$model,$parent,sanitize_title($brand.'-'.$model));
    }
    foreach($seed['products']??[] as $i=>$p){
        if(get_posts(['post_type'=>'mev_product','post_status'=>'any','meta_key'=>'mev_code','meta_value'=>$p['id'],'fields'=>'ids','numberposts'=>1]))continue;
        $id=wp_insert_post(['post_type'=>'mev_product','post_status'=>'publish','post_title'=>$p['name'],'post_content'=>'','menu_order'=>$i],true);
        if(is_wp_error($id))continue;
        update_post_meta($id,'mev_code',$p['id']); update_post_meta($id,'mev_front_id',$p['id']); update_post_meta($id,'mev_zh',$p['zh']);update_post_meta($id,'mev_colors',implode(',',$p['colors']));update_post_meta($id,'mev_demo','1');update_post_meta($id,'mev_image_file',sanitize_file_name($p['image']));
        if(!empty($categories[$p['category']]))wp_set_object_terms($id,[$categories[$p['category']]],'mev_category');
        if(!empty($materials[$p['material']]))wp_set_object_terms($id,[$materials[$p['material']]],'mev_material');
        if(!empty($vehicles[$p['brand']]))wp_set_object_terms($id,[$vehicles[$p['brand']]],'mev_vehicle');
    }
    add_option('mev_enquiry_recipient','info@magicocase.com');
    update_option('mev_seeded_v1',1);
}
register_activation_hook(__FILE__,'mev_install');
add_action('add_meta_boxes',function(){add_meta_box('mev_product_fields','产品资料 / Product details','mev_product_metabox','mev_product','normal','high');});
function mev_product_metabox($post){
    wp_nonce_field('mev_save_product','mev_product_nonce');
    $fields=['mev_code'=>['产品编号 / SKU','text'],'mev_zh'=>['中文产品名称','text'],'mev_desc_zh'=>['中文产品介绍','textarea'],'mev_colors'=>['颜色（十六进制，用逗号分隔）','text']];
    echo '<p>标题和编辑器为英文名称、英文介绍；右侧选择产品分类、材质、品牌/车型和特色图片。发布后前台自动同步。</p>';
    foreach($fields as $key=>$field){$v=get_post_meta($post->ID,$key,true);echo '<p><label for="'.esc_attr($key).'"><strong>'.esc_html($field[0]).'</strong></label><br>';
        if($field[1]==='textarea')echo '<textarea rows="5" style="width:100%" name="'.esc_attr($key).'" id="'.esc_attr($key).'">'.esc_textarea($v).'</textarea>';
        else echo '<input type="text" style="width:100%" name="'.esc_attr($key).'" id="'.esc_attr($key).'" value="'.esc_attr($v).'">';
        echo '</p>';
    }
    echo '<p><label><input type="checkbox" name="mev_demo" value="1" '.checked(get_post_meta($post->ID,'mev_demo',true),'1',false).'> 示例产品（适配性及图片尚待确认）</label></p>';
    if($file=get_post_meta($post->ID,'mev_image_file',true))echo '<p>原设计示例图片：'.esc_html($file).'。选择特色图片即可覆盖。</p>';
}
add_action('save_post_mev_product',function($id){
    if(!isset($_POST['mev_product_nonce'])||!wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['mev_product_nonce'])),'mev_save_product')||wp_is_post_revision($id)||(defined('DOING_AUTOSAVE')&&DOING_AUTOSAVE)||!current_user_can('edit_post',$id))return;
    foreach(['mev_code','mev_zh'] as $k)if(isset($_POST[$k]))update_post_meta($id,$k,sanitize_text_field(wp_unslash($_POST[$k])));
    if(isset($_POST['mev_desc_zh']))update_post_meta($id,'mev_desc_zh',sanitize_textarea_field(wp_unslash($_POST['mev_desc_zh'])));
    $colors=[];foreach(explode(',',sanitize_text_field(wp_unslash($_POST['mev_colors']??''))) as $c){$c=sanitize_hex_color(trim($c));if($c)$colors[]=$c;}
    update_post_meta($id,'mev_colors',implode(',',array_unique($colors)));
    update_post_meta($id,'mev_demo',isset($_POST['mev_demo'])?'1':'0');
    do_action('litespeed_purge_all');
});
foreach(['mev_category','mev_material','mev_vehicle'] as $tax){
    add_action($tax.'_add_form_fields',function(){wp_nonce_field('mev_term_name','mev_term_nonce');echo '<div class="form-field"><label for="mev_zh">中文名称</label><input name="mev_zh" id="mev_zh" type="text"><p>英文名称填写在「名称」字段，中文名称填写在这里。</p></div>';});
    add_action($tax.'_edit_form_fields',function($term){wp_nonce_field('mev_term_name','mev_term_nonce');echo '<tr class="form-field"><th><label for="mev_zh">中文名称</label></th><td><input name="mev_zh" id="mev_zh" type="text" value="'.esc_attr(get_term_meta($term->term_id,'mev_zh',true)).'"></td></tr>';});
}
function mev_save_term($id){if(!isset($_POST['mev_term_nonce'])||!wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['mev_term_nonce'])),'mev_term_name')||!current_user_can('manage_categories'))return;if(isset($_POST['mev_zh']))update_term_meta($id,'mev_zh',sanitize_text_field(wp_unslash($_POST['mev_zh'])));do_action('litespeed_purge_all');}
foreach(['mev_category','mev_material','mev_vehicle'] as $tax){add_action('created_'.$tax,'mev_save_term');add_action('edited_'.$tax,'mev_save_term');add_action('delete_'.$tax,function(){do_action('litespeed_purge_all');});}
add_filter('manage_mev_product_posts_columns',function($cols){$cols['mev_sku']='编号';$cols['mev_demo']='示例';return $cols;});
add_action('manage_mev_product_posts_custom_column',function($col,$id){if($col==='mev_sku')echo esc_html(get_post_meta($id,'mev_code',true));if($col==='mev_demo')echo get_post_meta($id,'mev_demo',true)==='1'?'是':'否';},10,2);
function mev_catalogue_data(){
    $data=['products'=>[],'brands'=>[],'categories'=>[],'materials'=>[],'translations'=>[]];
    foreach(['mev_category'=>'categories','mev_material'=>'materials'] as $tx=>$field){
        $terms=get_terms(['taxonomy'=>$tx,'hide_empty'=>false]);if(!is_wp_error($terms))foreach($terms as $term){$data[$field][]=$term->name;$z=get_term_meta($term->term_id,'mev_zh',true);if($z)$data['translations'][$term->name]=$z;}
    }
    $terms=get_terms(['taxonomy'=>'mev_vehicle','hide_empty'=>false]);if(!is_wp_error($terms)){
        foreach($terms as $term){$z=get_term_meta($term->term_id,'mev_zh',true);if($z)$data['translations'][$term->name]=$z;if(!$term->parent)$data['brands'][$term->name]=[];}
        foreach($terms as $term)if($term->parent){$p=get_term($term->parent,'mev_vehicle');if($p&&!is_wp_error($p)&&isset($data['brands'][$p->name]))$data['brands'][$p->name][]=$term->name;}
    }
    $posts=get_posts(['post_type'=>'mev_product','post_status'=>'publish','numberposts'=>-1,'orderby'=>['menu_order'=>'ASC','date'=>'DESC']]);
    foreach($posts as $p){
        $cats=wp_get_post_terms($p->ID,'mev_category',['fields'=>'names']);$mats=wp_get_post_terms($p->ID,'mev_material',['fields'=>'names']);$vs=wp_get_post_terms($p->ID,'mev_vehicle');$cats=is_wp_error($cats)?[]:$cats;$mats=is_wp_error($mats)?[]:$mats;$vs=is_wp_error($vs)?[]:$vs;
        $bs=[];$models=[];foreach($vs as $v){if(!$v->parent)$bs[]=$v->name;else{$parent=get_term($v->parent,'mev_vehicle');if($parent&&!is_wp_error($parent)){$bs[]=$parent->name;$models[]=['brand'=>$parent->name,'model'=>$v->name];}}}
        $bs=array_values(array_unique($bs));$image=get_the_post_thumbnail_url($p->ID,'large');
        if(!$image){$file=sanitize_file_name(get_post_meta($p->ID,'mev_image_file',true));$image=$file?get_stylesheet_directory_uri().'/assets/'.$file:get_stylesheet_directory_uri().'/assets/magicocase-logo.png';}
        $code=get_post_meta($p->ID,'mev_code',true);$zh=get_post_meta($p->ID,'mev_zh',true);if($zh)$data['translations'][$p->post_title]=$zh;
        $colors=[];foreach(explode(',',get_post_meta($p->ID,'mev_colors',true)) as $c){$color=sanitize_hex_color(trim($c));if($color)$colors[]=$color;}
        $data['products'][]=['id'=>get_post_meta($p->ID,'mev_front_id',true)?:'wp-'.$p->ID,'postId'=>$p->ID,'sku'=>$code,'name'=>$p->post_title,'nameZh'=>$zh,'description'=>wp_strip_all_tags($p->post_content),'descriptionZh'=>get_post_meta($p->ID,'mev_desc_zh',true),'brand'=>$bs[0]??'','brands'=>$bs,'models'=>$models,'material'=>$mats[0]??'','materials'=>$mats,'category'=>$cats[0]??'','categories'=>$cats,'image'=>esc_url_raw($image),'colors'=>$colors,'demo'=>get_post_meta($p->ID,'mev_demo',true)==='1'];
    }
    return $data;
}
function mev_recipient(){return sanitize_email(get_option('mev_enquiry_recipient','info@magicocase.com'))?:'info@magicocase.com';}
add_action('admin_menu',function(){add_options_page('MAGICOCASE 询价设置','MAGICOCASE 询价设置','manage_options','mev-settings','mev_settings_page');});
add_action('admin_init',function(){register_setting('mev_settings','mev_enquiry_recipient',['type'=>'string','sanitize_callback'=>'sanitize_email']);});
function mev_settings_page(){if(!current_user_can('manage_options'))return;echo '<div class="wrap"><h1>MAGICOCASE 询价设置</h1><p>客户询价保存于「客户询价」，并通过 WordPress 邮件函数发送。建议为站点配置 SMTP 并测试投递。</p><form method="post" action="options.php">';settings_fields('mev_settings');echo '<label for="mev_enquiry_recipient">收件邮箱 </label><input id="mev_enquiry_recipient" type="email" required name="mev_enquiry_recipient" value="'.esc_attr(mev_recipient()).'">';submit_button();echo '</form></div>';}
add_action('rest_api_init',function(){
    register_rest_route('magicoev/v1','/catalogue',['methods'=>'GET','callback'=>'mev_catalogue_data','permission_callback'=>'__return_true']);
    register_rest_route('magicoev/v1','/enquiry',['methods'=>'POST','permission_callback'=>'__return_true','callback'=>'mev_submit_enquiry']);
});
function mev_submit_enquiry(WP_REST_Request $r){
    $origin=$r->get_header('origin');if($origin&&wp_parse_url($origin,PHP_URL_HOST)!==wp_parse_url(home_url(),PHP_URL_HOST))return new WP_Error('invalid_origin','Invalid origin',['status'=>403]);
    $data=$r->get_json_params();if(!is_array($data))return new WP_Error('invalid','Invalid request',['status'=>400]);
    if(empty($data['consent'])||!empty($data['website']))return new WP_Error('invalid','Consent required',['status'=>400]);
    $name=sanitize_text_field($data['name']??'');$email=sanitize_email($data['email']??'');$message=sanitize_textarea_field($data['message']??'');
    if(!$name||!is_email($email)||!$message||strlen($name)>400||strlen($message)>12000)return new WP_Error('invalid','Please check the required fields.',['status'=>400]);
    $key='mev_rl_'.substr(hash_hmac('sha256',$_SERVER['REMOTE_ADDR']??'unknown',wp_salt('nonce')),0,32);$rate=(int)get_transient($key);
    if($rate>=5)return new WP_Error('rate_limit','Please try again later.',['status'=>429]);
    set_transient($key,$rate+1,10*MINUTE_IN_SECONDS);
    $body="Name: ".$name."\nEmail: ".$email."\n";
    foreach(['company','phone','vehicle','quantity','source','products','language'] as $f){$v=substr(sanitize_text_field($data[$f]??''),0,1000);if($v!=='')$body.=ucfirst($f).": ".$v."\n";}
    $body.="\nMessage:\n".$message;
    $id=wp_insert_post(['post_type'=>'mev_inquiry','post_status'=>'private','post_title'=>'Enquiry · '.gmdate('Y-m-d H:i:s'),'post_content'=>$body],true);
    if(is_wp_error($id))return new WP_Error('store_failed','Could not save enquiry',['status'=>500]);
    $mail=wp_mail(mev_recipient(),'MAGICOCASE Inquiry #'.$id,$body,['Content-Type: text/plain; charset=UTF-8','Reply-To: '.$email]);update_post_meta($id,'mev_mail_accepted',$mail?'1':'0');
    return rest_ensure_response(['success'=>true,'mailAccepted'=>(bool)$mail,'reference'=>$id]);
}
