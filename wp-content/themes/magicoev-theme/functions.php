<?php
if (!defined('ABSPATH')) exit;
add_action('after_setup_theme',function(){add_theme_support('post-thumbnails');add_theme_support('title-tag');add_theme_support('align-wide');});
function mev_theme_sections($part){$file=get_template_directory().'/seed/'.$part.'.html';return is_readable($file)?file_get_contents($file):'';}
function mev_theme_pages(){
    if(get_option('mev_pages_v1'))return;
    $ids=[];
    foreach(['home'=>['Home / 首页','magicoev-home'],'about'=>['About us / 关于我们','about-us'],'contact'=>['Contact us / 联系我们','contact-us']] as $part=>$desc){
        $existing=get_page_by_path($desc[1]);if($existing){$ids[$part]=$existing->ID;continue;}
        $seed=mev_theme_sections($part);
        // These are trusted theme-owned interactive HTML blocks. Do not permit untrusted HTML uploads.
        kses_remove_filters();
        try{$id=wp_insert_post(['post_type'=>'page','post_status'=>'publish','post_title'=>$desc[0],'post_name'=>$desc[1],'post_content'=>$seed],true);}finally{kses_init_filters();}
        if(!is_wp_error($id))$ids[$part]=$id;
    }
    if(isset($ids['home'])){update_option('show_on_front','page');update_option('page_on_front',$ids['home']);}
    update_option('mev_pages_v1',$ids);update_option('blogname','MAGICOCASE · MagicoEV');update_option('blogdescription','Automotive key cases and accessories');
}
add_action('after_switch_theme','mev_theme_pages');
function mev_theme_content($part){
    $ids=(array)get_option('mev_pages_v1',[]);
    $p=isset($ids[$part])?get_post($ids[$part]):null;
    $raw=$p&&$p->post_status==='publish'?$p->post_content:mev_theme_sections($part);
    // The interactive catalogue and forms require their semantic markup. If it has been deleted,
    // restore just this view from the original template rather than breaking the whole site.
    $required=['home'=>['id="heroTitle"','id="fitForm"','id="brandSelect"','id="productGrid"','id="filterPills"','id="helpInquiry"','id="otherBrands"'],'about'=>[],'contact'=>['data-enquiry-form="contact"']];
    foreach($required[$part] as $token)if(strpos($raw,$token)===false){$raw=mev_theme_sections($part);break;}
    $html=do_blocks($raw);
    return str_replace(['src="assets/','href="assets/'],['src="'.esc_url(get_template_directory_uri()).'/assets/','href="'.esc_url(get_template_directory_uri()).'/assets/'],$html);
}
function mev_theme_config(){
    $config=function_exists('mev_catalogue_data')?mev_catalogue_data():['products'=>[],'brands'=>[],'materials'=>[],'categories'=>[],'translations'=>[]];
    $config['assetBase']=get_template_directory_uri().'/assets/';
    $config['catalogueEndpoint']=rest_url('magicoev/v1/catalogue');
    $config['enquiryEndpoint']=function_exists('mev_submit_enquiry')?rest_url('magicoev/v1/enquiry'):'';
    $config['recipient']=function_exists('mev_recipient')?mev_recipient():'info@magicocase.com';
    $config['homeURL']=home_url('/');
    $config['initialView']='home';
    $config['pageURLs']=['home'=>home_url('/')];
    foreach((array)get_option('mev_pages_v1',[]) as $key=>$id){if($key!=='home')$config['pageURLs'][$key]=get_permalink($id);if(is_page($id))$config['initialView']=$key;}
    return $config;
}
add_action('save_post_page',function(){do_action('litespeed_purge_all');});
